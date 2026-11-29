// 한국어 문장이 단어 중간에서 잘리지 않게 한다. 웹에서만 필요한 스타일이다.
import { Platform, type TextStyle } from "react-native";

export const keepWords =
  Platform.OS === "web"
    ? ({ wordBreak: "keep-all" } as unknown as TextStyle)
    : undefined;
