// Herdr requires a view in every mod; this one is never placed ("place": "none"), since
// the mod only adds command palette entries (mod.json).
import { View, div } from "gpui-kit";

export default class SplitZmk extends View {
  render(cx) {
    return div();
  }
}
