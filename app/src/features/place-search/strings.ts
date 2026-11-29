// 메이트 화면이라 한국어만 쓴다. 문구는 프로토타입 v9의 M-12a를 따른다.
export const strings = {
  inputLabel: "장소 검색",
  placeholder: "가게·장소 이름으로 검색",
  back: "뒤로",
  added: "추가됨",
  hint: "장소 이름을 입력하면 찾아 드려요",
  loading: "검색 중",
  emptyTitle: (query: string) => `「${query}」 검색\n결과가 없어요`,
  emptyBody: "가게 이름을 짧게 줄이거나,\n도로명 주소로 검색해 보세요.",
  retry: "다시 시도",
  errorUnavailable:
    "지금은 장소를 검색할 수 없어요. 잠시 후 다시 시도해 주세요",
  errorRole: "메이트만 장소를 검색할 수 있어요",
  errorValidation: "검색어는 50자까지 쓸 수 있어요",
  errorNetwork: "네트워크 연결을 확인해 주세요",
  errorSession: "다시 로그인해 주세요",
  errorDefault: "검색하지 못했어요",
} as const;
