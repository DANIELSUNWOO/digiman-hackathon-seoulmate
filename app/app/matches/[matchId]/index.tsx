import { CourseRoute } from "../../../src/features/course-map/CourseRoute";
import { courseMapSlot } from "../../../src/features/course-map/CourseMap";
export default function Course() {
  return <CourseRoute mapSlot={courseMapSlot} />;
}
