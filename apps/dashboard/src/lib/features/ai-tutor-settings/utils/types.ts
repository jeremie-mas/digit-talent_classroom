import { digit-talent, type InferResponseType } from '$lib/utils/services/api';

export type GetOrgAiTutorRequest = (typeof digit-talent.organization)['ai-tutor']['$get'];
export type UpdateOrgAiTutorRequest = (typeof digit-talent.organization)['ai-tutor']['$put'];

export type GetCourseAiTutorRequest = (typeof digit-talent.course)[':courseId']['ai-tutor']['$get'];
export type UpdateCourseAiTutorRequest = (typeof digit-talent.course)[':courseId']['ai-tutor']['$put'];

export type GetOrgAiTutorSuccess = Extract<InferResponseType<GetOrgAiTutorRequest>, { success: true }>;
export type OrgAiTutorSettings = GetOrgAiTutorSuccess['data'];

export type GetCourseAiTutorSuccess = Extract<InferResponseType<GetCourseAiTutorRequest>, { success: true }>;
export type CourseAiTutorView = GetCourseAiTutorSuccess['data'];
export type CourseAiTutorOverride = CourseAiTutorView['override'];

export type GetTutorLeaderboardRequest = (typeof digit-talent.agent)['tutor-usage']['leaderboard']['$get'];
export type GetTutorSummaryRequest = (typeof digit-talent.agent)['tutor-usage']['summary']['$get'];
export type GetTutorLearnerDetailRequest = (typeof digit-talent.agent)['tutor-usage'][':userId']['$get'];

export type TutorLeaderboardSuccess = Extract<InferResponseType<GetTutorLeaderboardRequest>, { success: true }>;
export type TutorLeaderboardData = TutorLeaderboardSuccess['data'];

export type TutorSummarySuccess = Extract<InferResponseType<GetTutorSummaryRequest>, { success: true }>;
export type TutorSummaryData = TutorSummarySuccess['data'];

export type TutorLearnerDetailSuccess = Extract<InferResponseType<GetTutorLearnerDetailRequest>, { success: true }>;
export type TutorLearnerDetailData = TutorLearnerDetailSuccess['data'];
