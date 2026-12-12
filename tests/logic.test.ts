import {describe, expect, it} from "vitest";
import {PythonRandom, TaskSettings, type ReducedTrialRow} from "psyflow-web";
import {Controller} from "../src/controller";
import {summarizeOverall} from "../src/utils";

describe("Cambridge schedule and outcomes", () => {
  it("matches the first native trial and reverses the display in block two", () => {
    const controller = new Controller({});
    const settings = TaskSettings.from_dict({total_blocks: 2, total_trials: 72});
    const first = controller.build_trial(0, new PythonRandom(Number(settings.block_seed[0])));
    expect(first).toMatchObject({red_boxes: 4, blue_boxes: 6, red_left: true,
      token_color: "red", bet_options: [5,25,50,75,95]});
    expect(controller.build_trial(1, new PythonRandom(Number(settings.block_seed[1]))).bet_options)
      .toEqual([95,75,50,25,5]);
  });
  it("rounds a half stake to even and keeps a zero balance at zero", () => {
    const c = new Controller({initial_points: 105});
    expect(c.apply_bet_outcome({bet_percent: 50, won: false}).points_after).toBe(53);
    c.current_points = 1;
    expect(c.apply_bet_outcome({bet_percent: 5, won: false}).points_after).toBe(0);
    expect(c.apply_bet_outcome({bet_percent: 95, won: true}).points_after).toBe(0);
  });
  it("does not turn automatic stakes into choices or absent RTs into zero", () => {
    const rows = [
      {bet_timed_out:true, bet_order:"ascending", bet_percent:95, bet_rt_s:null},
      {color_timed_out:true, bet_percent:null, color_rt_s:null},
      {bet_order:"descending", bet_percent:25, bet_rt_s:0.4}
    ] as unknown as ReducedTrialRow[];
    expect(summarizeOverall(rows, 100)).toMatchObject({
      mean_bet_pct:"25.0", mean_bet_rt_ms:"400", mean_color_rt_ms:"—",
      delay_aversion:null, bet_timeout_count:1, color_timeout_count:1
    });
  });
});
