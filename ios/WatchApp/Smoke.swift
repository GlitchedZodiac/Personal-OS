// Headless self-smoke seam — DEBUG builds only, compiled out of release.
// Launching the app with environment variables drives the REAL AppModel
// paths (pairing → set logging → finish → sync) so a simulator run can be
// verified end-to-end without UI scripting:
//
//   SIMCTL_CHILD_PITAYA_SMOKE_PIN=<pin>     pair on launch via the normal flow
//   SIMCTL_CHILD_PITAYA_SMOKE_AUTORUN=1     then record + log sets + sync
//
// Output lines are prefixed PITAYA-SMOKE for log scraping.
//
// Watch-SIMULATOR facts (learned 2026-08-28, cost an afternoon):
// - simctl location (set AND route-mode start) never reaches CoreLocation in
//   the watch sim. Use PITAYA_SMOKE_FAKEGPS=<m/s> (RouteTracker seam) for any
//   flow that needs fixes — it walks NE from the Tres Cruces trailhead.
// - HealthKit's live builder generates SYNTHETIC heart rate (~70-95 bpm) and
//   a token distance during recorder sessions — so BPM UI renders, but
//   distance-gated moments (km splits) won't fire off HK's number.
// - healthd WEDGES between runs that opened an HKWorkoutSession: the next
//   launch's beginCollection() awaits forever. Reboot between full-flow runs:
//   xcrun simctl shutdown <udid> && xcrun simctl boot <udid>. On-close stalls
//   (endCollection/finishWorkout) are survived in-app by completeRecovery's
//   8 s deadline; none of this affects real hardware.

#if os(watchOS)
import Foundation

enum Smoke {
    /// Where the app talks to. Production, always — except a DEBUG simulator
    /// run pointed at `npm run dev` (PITAYA_SMOKE_BASEURL=http://localhost:3000),
    /// which is how a change to the mobile API is smoked BEFORE it deploys.
    static var baseURL: URL {
        #if DEBUG
        if let raw = ProcessInfo.processInfo.environment["PITAYA_SMOKE_BASEURL"],
           let url = URL(string: raw) {
            return url
        }
        #endif
        return MobileAPIClient.productionBaseURL
    }

    @MainActor
    static func runIfRequested(on model: AppModel) async {
        #if DEBUG
        let env = ProcessInfo.processInfo.environment

        // The look check: a ported screen with its board's invented figures,
        // for a screenshot beside the board (.github/workflows/watch-look.yml).
        if let look = env["PITAYA_LOOK"] {
            model.debugShowLook(look)
            log("look: \(look) — phase=\(String(describing: model.phase))")
            return
        }

        // Pair without a PIN ever being typed: a device session minted
        // locally for this run (the wrist twin of the browser smoke's minted
        // cookie). The session is revoked when the smoke is done.
        if let token = env["PITAYA_SMOKE_TOKEN"], model.phase == .welcome {
            await model.debugAdoptSession(accessToken: token)
            log("adopted a minted device session — phase=\(String(describing: model.phase))")
        }

        if let pin = env["PITAYA_SMOKE_PIN"], model.phase == .welcome {
            log("pairing via smoke PIN…")
            model.beginPairing()
            await model.pair(pin: pin)
            if case .pairedIntro = model.phase {
                log("PAIRED ok — history=\(model.historyCount) prExercises=\(model.prExerciseCount)")
                model.finishIntro()
            } else {
                log("PAIR FAILED: \(model.pairError ?? "unknown")")
                return
            }
        }

        // Any smoke-driven workout syncs under its own externalSource so
        // test rows are unmistakable and cleanup can never touch real data.
        if env["PITAYA_SMOKE_HOLD"] == "1" || env["PITAYA_SMOKE_AUTORUN"] == "1" {
            model.externalSourceOverride = "watch_smoke"
        }

        // Visual-verification aid: a local 3-round circuit with prescribed
        // weights (the backend can't build circuits yet — rounds field filed).
        if env["PITAYA_SMOKE_SAMPLE_CIRCUIT"] == "1" {
            model.debugInjectSequence(SequenceDef(
                id: "smoke-circuit",
                name: "Armor Builder (sample)",
                kind: "circuit",
                restSecondsDefault: 15,
                durationMinutes: nil,
                rounds: 3,
                steps: [
                    SequenceStep(exercise: "kb-swing", exerciseName: "Kettlebell Swing",
                                 reps: 15, seconds: nil, weightKg: 20, restSeconds: nil),
                    SequenceStep(exercise: "kb-goblet-squat", exerciseName: "Goblet Squat",
                                 reps: 10, seconds: nil, weightKg: 20, restSeconds: nil),
                    SequenceStep(exercise: "kb-clean-and-press", exerciseName: "Clean and Press",
                                 reps: 5, seconds: nil, weightKg: 16, restSeconds: nil),
                ],
                updatedAt: Date()
            ))
            log("sample circuit injected")
        }

        // Discipline-split check (2026-08-20): a gym routine with no bell in
        // it, so Workouts → Weight Training has something to list and the
        // Kettlebell list can be seen NOT to contain it.
        if env["PITAYA_SMOKE_SAMPLE_WEIGHTS"] == "1" {
            model.debugInjectSequence(SequenceDef(
                id: "smoke-weights",
                name: "Leg Day (sample)",
                kind: "straight",
                restSecondsDefault: 90,
                durationMinutes: nil,
                rounds: nil,
                steps: [
                    SequenceStep(exercise: "leg-press", exerciseName: "Leg Press",
                                 reps: 10, seconds: nil, weightKg: 120, restSeconds: nil),
                    SequenceStep(exercise: "back-squat", exerciseName: "Squat",
                                 reps: 5, seconds: nil, weightKg: 80, restSeconds: nil),
                    SequenceStep(exercise: "romanian-deadlift", exerciseName: "Romanian Deadlift",
                                 reps: 8, seconds: nil, weightKg: 60, restSeconds: nil),
                ],
                updatedAt: Date()
            ))
            log("sample weights routine injected")
        }

        // Prove the classifier, not just the screens: every routine the model
        // holds, with the list it will appear under.
        if env["PITAYA_SMOKE_DISCIPLINES"] == "1" {
            // The injected samples are there from launch; his real routines
            // arrive with the history fetch — wait for them or the dump only
            // ever proves the synthetic half.
            await model.refreshHistory()
            for sequence in model.sequences {
                log("discipline: \(model.discipline(of: sequence).rawValue) ← \(sequence.name)")
            }
            log("discipline: kettlebell=\(model.sequences(for: .kettlebell).count) weights=\(model.sequences(for: .weights).count)")
        }

        // WALK variant: an outdoor session with the real recorder + GPS, held
        // open for N seconds while a route is fed in (simctl location), then
        // finished and saved — proves the whole route pipeline to prod.
        if let seconds = env["PITAYA_SMOKE_WALK"].flatMap(Int.init), model.phase == .home {
            model.externalSourceOverride = "watch_smoke"
            log("walk: starting outdoor session for \(seconds)s…")
            await model.startWorkout(.walk)
            try? await Task.sleep(nanoseconds: UInt64(seconds) * 1_000_000_000)
            let route = model.recorder.route
            log("walk: fixes=\(route.coordinates.count) gpsDistance=\(Int(route.distanceMeters))m")
            log("walk: finishing…")
            await model.finishWorkout(.walk)
            log("walk: finished — summary dist=\(model.summary?.distanceMeters ?? -1)")
            await model.saveWorkout()
            log("walk: saved — syncState=\(String(describing: model.syncState))")
            return
        }

        // PHANTOM: the auto-discard guard (2026-08-29). A ~10 s accidental
        // start with nothing logged must vanish (no summary, no sync); the
        // same start under the smoke marker must still reach the summary
        // (the exemption that keeps scripted walks alive). Runs with NO
        // externalSourceOverride on purpose — if the guard regresses, the
        // fallback discard below keeps prod clean and logs FAIL.
        if env["PITAYA_SMOKE_PHANTOM"] == "1", model.phase == .home {
            log("phantom: starting 10s accidental session…")
            await model.startWorkout(.walk, useRecorder: true)
            try? await Task.sleep(nanoseconds: 10_000_000_000)
            await model.finishWorkout(.walk)
            if model.phase == .home && model.summary == nil {
                log("phantom PASS — discarded, no summary, nothing queued")
            } else {
                log("phantom FAIL — reached \(String(describing: model.phase)); discarding manually")
                model.discardWorkout()
            }
            // Exemption half: the smoke marker must bypass the guard.
            model.externalSourceOverride = "watch_smoke"
            await model.startWorkout(.walk, useRecorder: true)
            try? await Task.sleep(nanoseconds: 8_000_000_000)
            await model.finishWorkout(.walk)
            if model.summary != nil {
                log("phantom exemption PASS — smoke session reached summary")
                model.discardWorkout()
            } else {
                log("phantom exemption FAIL — smoke session was discarded")
            }
            return
        }

        // DOUBLESAVE: the duplicate-save regression harness. Finish a session,
        // then race two Save taps AND a background drain — the tap guard plus
        // WorkoutSyncFlight must collapse them so the server holds exactly
        // ONE row for the item's externalId.
        if env["PITAYA_SMOKE_DOUBLESAVE"] == "1", model.phase == .home {
            model.externalSourceOverride = "watch_smoke"
            await model.refreshHistory()
            await model.startWorkout(.kettlebell, useRecorder: false)
            model.weightKg = 16
            model.reps = 10
            model.logSet()
            await model.finishWorkout(.kettlebell)
            guard let externalId = model.pendingItemExternalId else {
                log("doublesave: no pending item after finish — FAIL")
                return
            }
            log("doublesave: racing two saves + a background drain…")
            async let firstSave: Void = model.saveWorkout()
            async let secondSave: Void = model.saveWorkout()
            let background = Task { await model.drainQueue() }
            _ = await (firstSave, secondSave)
            await background.value
            let rows = await model.debugCountWorkouts(externalId: externalId)
            log("doublesave: rows=\(rows.map(String.init) ?? "fetch-failed") state=\(String(describing: model.syncState))")
            log(rows == 1 ? "doublesave PASS" : "doublesave FAIL")
            return
        }

        // §03 deltas proof: run the sample circuit twice, saving both — the
        // second summary must carry "· vs <first run>" with per-stat deltas
        // (volume/time equal ⇒ ghost "="). Ends holding the saved summary.
        if env["PITAYA_SMOKE_CIRCUIT_TWICE"] == "1", model.phase == .home {
            model.externalSourceOverride = "watch_smoke"
            guard let circuit = model.sequences.first(where: { $0.id == "smoke-circuit" }) else {
                log("circuit-twice: sample circuit missing — set SAMPLE_CIRCUIT=1 too")
                return
            }
            for pass in 1...2 {
                await model.startSequence(circuit, useRecorder: false)
                let taps = circuit.steps.count * model.circuitTotalRounds(circuit)
                for _ in 0..<taps {
                    let advance = Task { await model.advanceCircuitStep(circuit) }
                    try? await Task.sleep(nanoseconds: 150_000_000)
                    model.skipCircuitRest()
                    await advance.value
                }
                log("circuit-twice pass \(pass): baseline=\(model.lastRunBaseline != nil) vol=\(model.summary?.totalVolumeKg ?? -1)")
                await model.saveWorkout()
                log("circuit-twice pass \(pass): saved — syncState=\(String(describing: model.syncState))")
                if pass == 1 {
                    model.dismissSummary()
                    // Let refreshHistory pull the just-synced row back down.
                    try? await Task.sleep(nanoseconds: 5_000_000_000)
                }
            }
            log("circuit-twice: done — vsBaseline=\(String(describing: model.lastRunBaseline?.startedAt)) — holding summary")
            return
        }

        // FREESTYLE end-to-end: record for N seconds with the real recorder,
        // stand in a synthetic HR trace (no sensor in the sim), finish, save.
        // Proves: zones fetched → timeInZones computed on-wrist → streams
        // downsampled to ≤200 → row lands as workoutType "freestyle".
        if let seconds = env["PITAYA_SMOKE_FREESTYLE"].flatMap(Int.init), model.phase == .home {
            model.externalSourceOverride = "watch_smoke"
            DoubleTapCoach.shared.coachShown = true // don't gate on the coach
            await model.refreshHistory()            // pulls zone boundaries
            log("freestyle: zones=\(model.zones.map { "\($0.tops)" } ?? "MISSING")")

            await model.startWorkout(.freestyle)

            #if DEBUG
            // Visual runs want the Effort graph alive DURING the session.
            if ProcessInfo.processInfo.environment["PITAYA_SMOKE_INJECT_EARLY"] == "1",
               model.recorder.hrStream.isEmpty {
                let hr = (0..<600).map { i -> Int in
                    let t = Double(i) / 600.0
                    return Int(105 + 80 * min(t * 1.6, 1.0))
                }
                let time = (0..<600).map { $0 * 2 }
                model.recorder.injectSyntheticStreams(hr: hr, time: time)
                log("freestyle: injected \(hr.count) synthetic HR samples (early)")
            }
            #endif

            try? await Task.sleep(nanoseconds: UInt64(seconds) * 1_000_000_000)

            #if DEBUG
            // 600 samples at 2 s cadence — a warm-up climbing through the
            // zones then settling, so every zone bucket gets real seconds
            // and the ≤200 downsample actually has work to do.
            if model.recorder.hrStream.isEmpty {
                let hr = (0..<600).map { i -> Int in
                    let t = Double(i) / 600.0
                    return Int(105 + 80 * min(t * 1.6, 1.0))
                }
                let time = (0..<600).map { $0 * 2 }
                model.recorder.injectSyntheticStreams(hr: hr, time: time)
                log("freestyle: injected \(hr.count) synthetic HR samples")
            }
            #endif

            await model.finishWorkout(.freestyle)
            log("freestyle: zoneSeconds=\(model.freestyleZoneSeconds.map { "\($0)" } ?? "nil")")
            await model.saveWorkout()
            log("freestyle: saved — syncState=\(String(describing: model.syncState))")
            // 2026-08-20: Save is one tap now — it confirms and returns him
            // home itself. If this ever prints .summary again, the second
            // "Done" tap is back.
            log("freestyle: phase after save = \(String(describing: model.phase))")
            return
        }

        // JUMP ROPE (2026-10-05). SETUP holds the setup screen for a
        // screenshot; otherwise a short interval session runs to its planned
        // end on the real engine — "work/rest/rounds", default 6/4/3 — then
        // a jump count is typed and the session is saved. Proves: the clock
        // derives rounds from elapsed time, marks land on the stream's
        // clock, the row syncs as workoutType "jump_rope" with its interval
        // record. RECORDER=1 uses HealthKit (synthetic HR in the simulator).
        if env["PITAYA_SMOKE_OPEN"] == "workouts", model.phase == .home {
            model.openWorkoutList()
            log("open: workout list")
            return
        }
        if env["PITAYA_SMOKE_ROPE_SETUP"] == "1", model.phase == .home {
            model.openJumpRope()
            log("rope: setup screen")
            return
        }
        if let spec = env["PITAYA_SMOKE_ROPE"], model.phase == .home {
            model.externalSourceOverride = "watch_smoke"
            DoubleTapCoach.shared.coachShown = true
            await model.refreshHistory()
            let parts = spec.split(separator: "/").compactMap { Int($0) }
            let continuous = spec == "continuous"
            var config = RopeConfig()
            config.intervals = !continuous
            config.workSeconds = parts.count > 0 ? parts[0] : 6
            config.restSeconds = parts.count > 1 ? parts[1] : 4
            config.rounds = parts.count > 2 ? parts[2] : 3
            let saved = model.ropeConfig
            model.ropeConfig = config
            let useRecorder = env["PITAYA_SMOKE_RECORDER"] == "1"
            log("rope: starting \(config.protocolLabel) × \(config.rounds) (recorder \(useRecorder ? "ON" : "off"))…")
            await model.startJumpRope(useRecorder: useRecorder)
            if env["PITAYA_SMOKE_ROPE_HOLD"] == "1" {
                log("rope: holding on the live face")
                return
            }
            if continuous {
                try? await Task.sleep(nanoseconds: 25_000_000_000)
                await model.endJumpRope()
            } else {
                // The engine ends the session itself when the plan runs out.
                for _ in 0..<600 {
                    if case .liveJumpRope = model.phase {
                        try? await Task.sleep(nanoseconds: 250_000_000)
                    } else { break }
                }
            }
            model.ropeConfig = saved
            saved.save()
            guard let item = model.debugPendingItem, let rope = item.metricsData?.intervals else {
                log("rope FAIL — no pending item (phase \(String(describing: model.phase)))")
                return
            }
            log("rope: type=\(item.workoutType) rounds=\(rope.roundsCompleted) jump=\(rope.jumpSeconds)s rest=\(rope.restSecondsTotal)s marks=\(rope.marks)")
            log("rope: row=\(item.exercises?.first.map { "\($0.name) sets=\($0.sets ?? -1) seconds=\($0.seconds ?? -1) id=\($0.exercise ?? "nil")" } ?? "none") hrPoints=\(item.metricsData?.hrStream?.count ?? 0) estimate=\(rope.jumpsEstimated.map { String($0.total) } ?? "none (no motion sensor)")")
            model.setManualJumps(321)
            log("rope: manual jumps on item = \(model.debugPendingItem?.metricsData?.intervals?.jumps?.total ?? -1)")
            if env["PITAYA_SMOKE_NOSAVE"] == "1" {
                log("rope: NOSAVE — holding the summary")
                return
            }
            await model.saveWorkout()
            log("rope: saved — syncState=\(String(describing: model.syncState)) externalId=\(item.externalId)")
            return
        }

        // VOICE LOG (2026-10-05). A freestyle session where each "|"-separated
        // phrase goes through the real voice route as a transcript (the
        // script has no microphone) and the real entry handling; then one
        // undo, finish, and what the session would send. NOSAVE=1 stops
        // before the sync.
        if let phrases = env["PITAYA_SMOKE_VOICELOG"], model.phase == .home {
            model.externalSourceOverride = "watch_smoke"
            DoubleTapCoach.shared.coachShown = true
            await model.refreshHistory()
            await model.startWorkout(.freestyle, useRecorder: false)
            for phrase in phrases.split(separator: "|").map(String.init) {
                let ms = await model.debugVoiceEntry(transcript: phrase)
                let last = model.voiceEntries.last
                log("voice: \"\(phrase)\" → \(last?.status.rawValue ?? "?") \(last?.lines ?? []) in \(ms) ms")
            }
            if env["PITAYA_SMOKE_VOICE_UNDO"] == "1" {
                model.undoLastVoiceEntry()
                log("voice: undo → \(model.countedVoiceEntries.count) counted of \(model.voiceEntries.count) kept")
            }
            // 2026-10-09: take back an EARLIER entry and put it back — the
            // log screen's two buttons.
            if env["PITAYA_SMOKE_VOICE_REMOVE"] == "1", let first = model.voiceEntries.first {
                model.removeVoiceEntry(first.id)
                log("voice: removed first → \(model.countedVoiceEntries.count) counted, status=\(model.voiceEntries.first?.status.rawValue ?? "gone")")
                model.restoreVoiceEntry(first.id)
                log("voice: put back → \(model.countedVoiceEntries.count) counted, status=\(model.voiceEntries.first?.status.rawValue ?? "gone")")
            }
            if env["PITAYA_SMOKE_VOICE_LOG"] == "1" {
                model.debugShowVoiceLog = true
                log("voice: holding with the log open")
                return
            }
            if env["PITAYA_SMOKE_VOICE_HOLD"] == "1" {
                log("voice: holding on the live face")
                return
            }
            await model.finishWorkout(.freestyle)
            guard let item = model.debugPendingItem else {
                log("voice FAIL — no pending item (phase \(String(describing: model.phase)))")
                return
            }
            for row in item.exercises ?? [] {
                log("voice row: \(row.name) id=\(row.exercise ?? "nil") sets=\(row.sets ?? -1) reps=\(row.reps ?? -1) kg=\(row.weightKg.map { String($0) } ?? "nil") x\(row.implements ?? 1) sec=\(row.seconds ?? -1) vest=\(row.load.map { String($0.kg) } ?? "nil")")
            }
            log("voice: setLog=\(item.metricsData?.setLog?.count ?? 0) entries")
            if env["PITAYA_SMOKE_NOSAVE"] == "1" {
                log("voice: NOSAVE — holding the summary")
                return
            }
            await model.saveWorkout()
            log("voice: saved — syncState=\(String(describing: model.syncState)) externalId=\(item.externalId)")
            return
        }

        // §08 visual check: present the wrist-voice weight confirm card.
        if let weight = env["PITAYA_SMOKE_VOICE"].flatMap(Double.init), model.phase == .home {
            model.presentVoiceWeight(weight)
            log("voice: weight confirm card at \(weight) kg")
            return
        }

        // HOLD variant: start a kettlebell session, log one set, and stay on
        // the live set-logger screen (for visual verification runs).
        if env["PITAYA_SMOKE_HOLD"] == "1", model.phase == .home {
            await model.startWorkout(.kettlebell, useRecorder: false)
            model.weightKg = 16
            model.reps = 10
            model.logSet()
            log("hold: live on set logger, 1 set logged")
            return
        }

        guard env["PITAYA_SMOKE_AUTORUN"] == "1", model.phase == .home else { return }

        // Bootstrap no longer blocks on the network; smoke needs real
        // baselines before evaluating PRs, so refresh explicitly.
        await model.refreshHistory()

        // RECORDER=1: use the real HealthKit recorder (works when the sim
        // install already granted HK) so stream capture gets smoked too.
        let useRecorder = env["PITAYA_SMOKE_RECORDER"] == "1"
        log("autorun: starting kettlebell workout (recorder \(useRecorder ? "ON" : "off"))…")
        await model.startWorkout(.kettlebell, useRecorder: useRecorder)

        // Below-baseline set (no PR expected on real history), then a heavy
        // single designed to beat any stored swing weight PR.
        if let swing = ExerciseCatalog.byId("kb-swing") {
            model.currentExercise = swing
        }
        model.weightKg = 12
        model.reps = 10
        model.logSet()
        log("set 1: swing 12kg×10 pr=\(model.loggedSets.last?.isWeightPR ?? false)")

        model.weightKg = 48
        model.reps = 5
        model.logSet()
        log("set 2: swing 48kg×5 pr=\(model.loggedSets.last?.isWeightPR ?? false)")

        // With the recorder on, linger so several HR samples accumulate.
        try? await Task.sleep(nanoseconds: useRecorder ? 15_000_000_000 : 3_000_000_000)
        await model.finishWorkout(.kettlebell)
        log("finished — reviewing (unsaved), now saving…")
        await model.saveWorkout()

        let prs = model.summary?.prs ?? []
        let source = model.syncState == .synced ? "SERVER-CONFIRMED" : "local-estimate"
        log("finished — sets=\(model.summary?.setCount ?? 0) volume=\(model.summary?.totalVolumeKg ?? 0) prs(\(source))=\(prs.map { "\($0.exerciseId)/\($0.kind)=\($0.value)" }.joined(separator: ","))")
        log("syncState=\(String(describing: model.syncState)) baselineExercises=\(model.prExerciseCount)")
        #endif
    }

    static func log(_ message: String) {
        print("PITAYA-SMOKE: \(message)")
    }
}
#endif
