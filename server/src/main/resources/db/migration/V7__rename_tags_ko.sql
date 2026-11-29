-- 디자인 최종본(11/28) 취향 카테고리 한국어 이름 변경. 일본어 이름(name_ja)과 id·부모 관계는 그대로라 저장된 취향은 영향 없음
-- 「코스메 쇼핑」 → 「화장품 쇼핑」, 「고기」 → 「고깃집」 (둘 다 2단계 항목)
UPDATE tags SET name_ko = '화장품 쇼핑' WHERE category = 'BEAUTY' AND depth = 2 AND name_ko = '코스메 쇼핑';
UPDATE tags SET name_ko = '고깃집' WHERE category = 'FOOD' AND depth = 2 AND name_ko = '고기';
