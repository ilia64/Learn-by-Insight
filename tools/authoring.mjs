import { createCourse } from './authoring/create-course.mjs';
import { createLesson } from './authoring/create-lesson.mjs';
import { printFingerprint } from './authoring/review.mjs';
export { createCourse, createLesson };
export { checkAuthoring } from './authoring/validate.mjs';

if (import.meta.main) {
  const [kind, ...args] = process.argv.slice(2);
  if (kind === 'course' && args.length === 3) createCourse(process.cwd(), ...args);
  else if (kind === 'lesson' && args.length === 4) createLesson(process.cwd(), ...args);
  else if (kind === 'revision' && args.length === 4) createLesson(process.cwd(), ...args, true);
  else if (kind === 'fingerprint' && args.length >= 1) printFingerprint(process.cwd(), ...args);
  else throw Error('Expected course ID FAMILY/GROUP TITLE, lesson|revision COURSE CHAPTER ID TITLE or fingerprint COURSE ID');
}
