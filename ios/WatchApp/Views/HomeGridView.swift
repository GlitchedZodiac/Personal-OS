// Home — the Pitaya look, direction B. A PORT of
// docs/design/pitaya-look/canvases/watch/Main.dc.html (and its scrolled state,
// HomeMore.dc.html). Every size, colour and word below is read from that
// file: geometry is the board's px halved, type goes through the legibility
// curve, icons are the board's own symbols (Assets.xcassets/BoardIcons).
//
// What the board holds, top to bottom (the build list, THE PORT GATE §2):
//   1. "Train" (Space Grotesk 34/700, -0.02em) and the "Ready" chip → the
//      readiness screen (a 32 pt header chip, the documented exception).
//   2. The two-tone ring with this week's workouts inside (white = strength,
//      pale coral = easy, white glow), "workouts" under it; beside it two
//      figures in berry panels: calories burned and active time this week.
//   3. Eight tiles, two in a row: Routines, Freestyle, Walk, Rope, Hike,
//      Treadmill, Trail run, Weights. Then a Settings row.
//   4. Scrolling: the content fades in under the clock once it moves.
//
// Abilities (watch-round.md "Where today's abilities went", Home): the
// Workouts list became these tiles; the readiness chip is kept; the week
// ticks became the ring; the "soon" tiles are gone (ruled, item 3).
// Ruled as drawn on 4 Dec: the due-routine and trained-today lines are not
// on Home any more.

#if os(watchOS)
import SwiftUI

struct HomeGridView: View {
    @EnvironmentObject private var model: AppModel
    /// 0 at rest → 1 once the list has moved 28 pt (the board's 56 px range).
    @State private var fade: CGFloat = 0
    @State private var position = ScrollPosition(edge: .top)

    var body: some View {
        ZStack {
            PitayaBackgroundB()
            ScrollView {
                VStack(alignment: .leading, spacing: 0) {
                    header
                    figures
                        .padding(.top, Theme.r3(6))
                    tiles
                    settingsRow
                        .padding(.top, Theme.r3(8))
                }
                // padding: 26px 20px 44px
                .padding(.top, Theme.r3(26))
                .padding(.horizontal, Theme.r3(20))
                .padding(.bottom, Theme.r3(44))
            }
            .scrollIndicators(.hidden)
            .scrollPosition($position)
            #if DEBUG
            .task {
                if let y = model.debugLookScrollY { position.scrollTo(y: y) }
            }
            #endif
            .onScrollGeometryChange(for: CGFloat.self) { geo in
                geo.contentOffset.y + geo.contentInsets.top
            } action: { _, offset in
                fade = min(max(offset / Theme.r3(56), 0), 1)
            }
            .mask(alignment: .top) { scrollMask }
            .ignoresSafeArea()
        }
        .foregroundStyle(.white)
    }

    // MARK: - Header

    private var header: some View {
        HStack(spacing: 0) {
            Text("Train")
                .font(Theme.B.sg(34))
                .tracking(Theme.B.tracking(-0.02, px: 34))
            ReadyChip(readiness: model.readiness) { model.openReady() }
                .padding(.leading, Theme.r3(12))
            Spacer(minLength: 0)
        }
        .frame(height: Theme.r3(40))
        .padding(.leading, Theme.r3(16))
        .padding(.trailing, Theme.r3(12))
    }

    // MARK: - The ring and this week's figures

    private var figures: some View {
        HStack(spacing: Theme.r3(14)) {
            VStack(spacing: Theme.r3(2)) {
                ZStack {
                    WeekRing(strength: model.week.strength, easy: model.week.easy)
                    Text("\(model.week.workouts)")
                        .font(Theme.B.sg(58))
                        .tracking(Theme.B.tracking(-0.03, px: 58))
                        .monospacedDigit()
                }
                .frame(width: Theme.r3(112), height: Theme.r3(112))
                Text(model.week.workouts == 1 ? "workout" : "workouts")
                    .font(Theme.B.inter(24))
            }
            .frame(width: Theme.r3(112))
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(
                "\(model.week.workouts) workouts this week: \(model.week.strength) strength, \(model.week.easy) easy"
            )

            VStack(alignment: .leading, spacing: Theme.r3(8)) {
                figure(icon: "w-flame", value: kcalText, label: "kcal", spoken: "Calories burned")
                figure(icon: "w-time", value: activeText, label: "active", spoken: "Active time")
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .frame(height: Theme.r3(156))
    }

    private func figure(icon: String, value: String, label: String, spoken: String) -> some View {
        HStack(spacing: Theme.r3(10)) {
            BoardIcon(icon, px: 26)
                .frame(width: Theme.r3(44), height: Theme.r3(44))
                .background(Theme.B.panel, in: RoundedRectangle(cornerRadius: Theme.B.radius))
                .accessibilityLabel(spoken)
            VStack(alignment: .leading, spacing: 0) {
                Text(value)
                    .font(Theme.B.sg(34))
                    .monospacedDigit()
                    .frame(height: Theme.r3(34))
                Text(label)
                    .font(Theme.B.inter(24))
                    .frame(height: Theme.r3(28))
            }
            .lineLimit(1)
        }
        .frame(height: Theme.r3(62))
    }

    private var kcalText: String {
        model.week.kcal.formatted(.number.grouping(.automatic))
    }

    /// "4:12" — hours and minutes, as the board writes active time.
    private var activeText: String {
        let minutes = model.week.activeMinutes
        return "\(minutes / 60):" + String(format: "%02d", minutes % 60)
    }

    // MARK: - Tiles

    private var tiles: some View {
        VStack(spacing: 0) {
            tileRow(
                ("w-rounds", "Routines", { model.openWorkoutList() }),
                ("w-bolt", "Freestyle", { start(.freestyle) })
            )
            tileRow(
                ("w-walk", "Walk", { start(.walk) }),
                ("w-rope", "Rope", { model.openJumpRope() })
            )
            tileRow(
                ("w-hike", "Hike", { model.openHikeMenu() }),
                ("w-tread", "Treadmill", { start(.treadmill) })
            )
            tileRow(
                ("w-run", "Trail run", { start(.run) }),
                // The Weights tile is today's free weights session (plate steps).
                ("w-dumb", "Weights", {
                    Task { await model.startWorkout(.kettlebell, plateDetents: true) }
                })
            )
        }
    }

    private typealias Tile = (icon: String, title: String, action: () -> Void)

    private func tileRow(_ left: Tile, _ right: Tile) -> some View {
        HStack(spacing: Theme.r3(8)) {
            tile(left)
            tile(right)
        }
        .padding(.top, Theme.r3(8))
    }

    private func tile(_ t: Tile) -> some View {
        Button(action: t.action) {
            VStack(spacing: Theme.r3(4)) {
                BoardIcon(t.icon, px: 42)
                Text(t.title)
                    .font(Theme.B.inter(24))
                    .lineLimit(1)
            }
            .frame(maxWidth: .infinity)
            .frame(height: Theme.r3(104))
            .background(Theme.B.panel, in: RoundedRectangle(cornerRadius: Theme.B.radius))
            .contentShape(RoundedRectangle(cornerRadius: Theme.B.radius))
        }
        .buttonStyle(.plain)
    }

    private func start(_ kind: WorkoutKind) {
        Task { await model.startWorkout(kind) }
    }

    // MARK: - Settings

    private var settingsRow: some View {
        Button {
            model.openSettings()
        } label: {
            HStack(spacing: Theme.r3(12)) {
                BoardIcon("w-gear", px: 30)
                Text("Settings")
                    .font(Theme.B.inter(24))
            }
            .frame(maxWidth: .infinity)
            .frame(height: Theme.r3(76))
            .background(Theme.B.panel, in: RoundedRectangle(cornerRadius: Theme.B.radius))
            .contentShape(RoundedRectangle(cornerRadius: Theme.B.radius))
        }
        .buttonStyle(.plain)
    }

    // MARK: - The fade under the clock
    //
    // `mask-image: linear-gradient(to bottom, transparent 0, transparent 40px,
    // #000 88px)`, `mask-size: 100% 572px`, sliding from `0 -88px` at rest to
    // `0 0` over the first 56 px of scroll: at rest nothing fades; once the
    // list moves, everything under the clock fades out.

    private var scrollMask: some View {
        let height = Theme.r3(572)
        return LinearGradient(
            stops: [
                .init(color: .clear, location: 0),
                .init(color: .clear, location: 40 / 572),
                .init(color: .black, location: 88 / 572),
                .init(color: .black, location: 1),
            ],
            startPoint: .top, endPoint: .bottom
        )
        .frame(height: height)
        .offset(y: -Theme.r3(88) * (1 - fade))
        .frame(maxHeight: .infinity, alignment: .top)
    }
}

// MARK: - The week ring

/// The two-tone ring: a 20 % white track, the strength arc in white with a
/// white glow, the easy arc in pale coral. Board: 112 px, r 49, stroke 12,
/// round caps, starting at the top. Each arc is separated from the next by
/// the board's 17.5 px gap (8.8 px each side of the top).
private struct WeekRing: View {
    let strength: Int
    let easy: Int

    private let r: CGFloat = 49
    private var circumference: CGFloat { 2 * .pi * r }
    private let gap: CGFloat = 17.5

    var body: some View {
        let total = strength + easy
        let gaps = (strength > 0 ? 1 : 0) + (easy > 0 ? 1 : 0)
        let usable = circumference - CGFloat(gaps > 1 ? 2 : 0) * gap
        let white = total == 0 ? 0 : usable * CGFloat(strength) / CGFloat(total)
        let coral = total == 0 ? 0 : usable * CGFloat(easy) / CGFloat(total)
        let lead: CGFloat = gaps > 1 ? gap / 2 : 0

        ZStack {
            Circle()
                .stroke(Color.white.opacity(0.2), lineWidth: Theme.r3(12))
            if coral > 0 {
                arc(from: lead + white + (white > 0 ? gap : 0), length: coral)
                    .stroke(Theme.B.paleCoral, style: stroke)
            }
            if white > 0 {
                arc(from: lead, length: white)
                    .stroke(Color.white, style: stroke)
                    .shadow(color: .white.opacity(0.8), radius: Theme.r3(8) / 2)
            }
        }
        .padding(Theme.r3(56 - r)) // the r 49 circle centred in 112 px
        .rotationEffect(.degrees(-90))
    }

    private var stroke: StrokeStyle {
        StrokeStyle(lineWidth: Theme.r3(12), lineCap: .round)
    }

    private func arc(from start: CGFloat, length: CGFloat) -> some Shape {
        let total = circumference
        // A full ring with no gap would draw two round caps on top of each
        // other; trim just short of the whole.
        let from = start / total
        let to = min(start + length, start + total - 0.5) / total
        return Circle().trim(from: from, to: to)
    }
}

// MARK: - The "Ready" chip

/// Observed directly (a nested ObservableObject through the model wouldn't
/// re-render; the 2026-08-10 lesson). Shown when there is a morning read,
/// as today; opens the readiness screen.
private struct ReadyChip: View {
    @ObservedObject var readiness: Readiness
    let open: () -> Void

    var body: some View {
        if readiness.verdict != nil {
            Button(action: open) {
                HStack(spacing: Theme.r3(6)) {
                    Text("Ready")
                        .font(Theme.B.inter(24))
                        .lineLimit(1)
                    PitayaGlyph(
                        paths: ["M9 5.5 15.5 12 9 18.5"],
                        style: .stroke(width: 3.2), color: .white, size: Theme.r3(16)
                    )
                }
                .padding(.horizontal, Theme.r3(12))
                .frame(height: Theme.r3(40))
                .background(Theme.B.panel, in: RoundedRectangle(cornerRadius: Theme.B.radius))
                // Board: the link is 64 px tall around the 40 px chip — the
                // 32 pt header-chip exception to the 38 pt floor.
                .pitayaTappable(minHeight: 32)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Readiness: ready. Open the readiness screen")
        }
    }
}
#endif
