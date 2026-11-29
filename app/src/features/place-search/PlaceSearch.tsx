// M-12a 장소 검색. 화면 틀 없이 검색창과 결과만 둔다. 고른 뒤의 확인 시트와 저장은 Q-06·Q-07.
import type { ReactElement } from "react";
import { placeSearchApi, type PlaceSearchApi } from "./api";
import { PlaceResults } from "./PlaceResults";
import { SearchBar } from "./SearchBar";
import type { PlaceResult } from "./types";
import { QUERY_MAX, usePlaceSearch } from "./usePlaceSearch";

export interface PlaceSearchProps {
  api?: PlaceSearchApi;
  /** 있으면 검색창 왼쪽에 뒤로 버튼을 둔다. */
  onBack?: () => void;
  /** 이미 추가한 곳은 누를 수 없다. */
  isAdded?: (place: PlaceResult) => boolean;
  onSelect: (place: PlaceResult) => void;
}

export function PlaceSearch({
  api = placeSearchApi,
  onBack,
  isAdded,
  onSelect,
}: PlaceSearchProps): ReactElement {
  const { text, setText, state, submit } = usePlaceSearch(api);
  return (
    <>
      <SearchBar
        onBack={onBack}
        value={text}
        onChangeText={setText}
        maxLength={QUERY_MAX}
        onSubmitEditing={submit}
      />
      <PlaceResults
        state={state}
        query={text.trim()}
        isAdded={isAdded}
        onSelect={onSelect}
        onRetry={submit}
      />
    </>
  );
}
