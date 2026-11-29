// 메이트가 읽는 MATCH-03 / MATCH-06 중 M-21·M-22에서 쓰는 부분.
import type { MapMarker, MapPoint } from "../app-map";
import type { MatchItem } from "../mate-home/types";

export interface Traveler {
  nickname: string;
  gender: "MALE" | "FEMALE" | null;
  ageGroup: number | null;
  profileImageUrl: string | null;
  bio: string | null;
}

export interface TravelerMatch extends Pick<
  MatchItem,
  "chatStatus" | "courseMap" | "progress" | "trip"
> {
  status: string;
  partner: Traveler;
}

export interface VisitedMap {
  /** 인증한 스팟만 담는다. */
  markers: MapMarker[];
  /** 인증한 스팟이 없을 때 지도를 둘 곳 */
  center?: MapPoint;
}
