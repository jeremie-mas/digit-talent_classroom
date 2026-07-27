import { digit-talent, type InferResponseType } from '$lib/utils/services/api';

// List lessons types
export type ListLessonsRequest = (typeof digit-talent.course)[':courseId']['lesson']['$get'];
export type ListLessonsResponse = InferResponseType<ListLessonsRequest> | null;
export type ListLessonsSuccess = Extract<InferResponseType<ListLessonsRequest>, { success: true }>;
export type ListLessons = ListLessonsSuccess['data'];

// Get lesson types
export type GetLessonRequest = (typeof digit-talent.course)[':courseId']['lesson'][':lessonId']['$get'];
export type GetLessonResponse = InferResponseType<GetLessonRequest> | null;
export type GetLessonSuccess = Extract<InferResponseType<GetLessonRequest>, { success: true }>;
export type Lesson = GetLessonSuccess['data'];

// Create lesson types
export type CreateLessonRequest = (typeof digit-talent.course)[':courseId']['lesson']['$post'];
export type CreateLessonResponse = InferResponseType<CreateLessonRequest>;
export type CreateLessonSuccess = Extract<CreateLessonResponse, { success: true }>;
export type CreateLessonData = CreateLessonSuccess['data'];

// Update lesson types
export type UpdateLessonRequest = (typeof digit-talent.course)[':courseId']['lesson'][':lessonId']['$put'];
export type UpdateLessonResponse = InferResponseType<UpdateLessonRequest>;
export type UpdateLessonSuccess = Extract<UpdateLessonResponse, { success: true }>;
export type UpdateLessonData = UpdateLessonSuccess['data'];

// Delete lesson types
export type DeleteLessonRequest = (typeof digit-talent.course)[':courseId']['lesson'][':lessonId']['$delete'];
export type DeleteLessonResponse = InferResponseType<DeleteLessonRequest>;
export type DeleteLessonSuccess = Extract<DeleteLessonResponse, { success: true }>;
export type DeleteLessonData = DeleteLessonSuccess['data'];

// Create course section types
export type CreateCourseSectionRequest = (typeof digit-talent.course)[':courseId']['section']['$post'];
export type CreateCourseSectionResponse = InferResponseType<CreateCourseSectionRequest>;
export type CreateCourseSectionSuccess = Extract<CreateCourseSectionResponse, { success: true }>;
export type CreateCourseSectionData = CreateCourseSectionSuccess['data'];

// Update course section types
export type UpdateCourseSectionRequest = (typeof digit-talent.course)[':courseId']['section'][':sectionId']['$put'];
export type UpdateCourseSectionResponse = InferResponseType<UpdateCourseSectionRequest>;
export type UpdateCourseSectionSuccess = Extract<UpdateCourseSectionResponse, { success: true }>;
export type UpdateCourseSectionData = UpdateCourseSectionSuccess['data'];

// Delete course section types
export type DeleteCourseSectionRequest = (typeof digit-talent.course)[':courseId']['section'][':sectionId']['$delete'];
export type DeleteCourseSectionResponse = InferResponseType<DeleteCourseSectionRequest>;
export type DeleteCourseSectionSuccess = Extract<DeleteCourseSectionResponse, { success: true }>;
export type DeleteCourseSectionData = DeleteCourseSectionSuccess['data'];

// Reorder course sections types
export type ReorderCourseSectionsRequest = (typeof digit-talent.course)[':courseId']['section']['reorder']['$post'];
export type ReorderCourseSectionsResponse = InferResponseType<ReorderCourseSectionsRequest>;
export type ReorderCourseSectionsSuccess = Extract<ReorderCourseSectionsResponse, { success: true }>;
export type ReorderCourseSectionsData = ReorderCourseSectionsSuccess['data'];

// Promote ungrouped section types
export type PromoteUngroupedSectionRequest =
  (typeof digit-talent.course)[':courseId']['section']['promote-ungrouped']['$post'];
export type PromoteUngroupedSectionResponse = InferResponseType<PromoteUngroupedSectionRequest>;
export type PromoteUngroupedSectionSuccess = Extract<PromoteUngroupedSectionResponse, { success: true }>;
export type PromoteUngroupedSectionData = PromoteUngroupedSectionSuccess['data'];

// Reorder lessons types
export type ReorderLessonsRequest = (typeof digit-talent.course)[':courseId']['lesson']['reorder']['$post'];
export type ReorderLessonsResponse = InferResponseType<ReorderLessonsRequest>;
export type ReorderLessonsSuccess = Extract<ReorderLessonsResponse, { success: true }>;
export type ReorderLessonsData = ReorderLessonsSuccess['data'];

// Course Section type (derived from Course API response which includes course_section array)
// Since sections are returned as part of Course, we can use CreateCourseSectionData or UpdateCourseSectionData
// But for consistency, we'll use the create response as the base type
export type CourseSection = CreateCourseSectionData;

// Course Section with lessons (used when sections are populated with their lessons)
export interface CourseSectionWithLessons extends CourseSection {
  lessons: ListLessons;
}

// Get lesson comments types
export type GetLessonCommentsRequest =
  (typeof digit-talent.course)[':courseId']['lesson'][':lessonId']['comment']['$get'];
export type GetLessonCommentsResponse = InferResponseType<GetLessonCommentsRequest> | null;
export type GetLessonCommentsSuccess = Extract<InferResponseType<GetLessonCommentsRequest>, { success: true }>;
export type LessonCommentsData = GetLessonCommentsSuccess['data'];
export type LessonComments = LessonCommentsData['items'];

// Create lesson comment types
export type CreateLessonCommentRequest =
  (typeof digit-talent.course)[':courseId']['lesson'][':lessonId']['comment']['$post'];
export type CreateLessonCommentResponse = InferResponseType<CreateLessonCommentRequest>;
export type CreateLessonCommentSuccess = Extract<CreateLessonCommentResponse, { success: true }>;
export type CreateLessonComment = CreateLessonCommentSuccess['data'];

// Delete lesson comment types
export type DeleteLessonCommentRequest =
  (typeof digit-talent.course)[':courseId']['lesson']['comment'][':commentId']['$delete'];
export type DeleteLessonCommentResponse = InferResponseType<DeleteLessonCommentRequest>;
export type DeleteLessonCommentSuccess = Extract<DeleteLessonCommentResponse, { success: true }>;
export type DeleteLessonCommentData = DeleteLessonCommentSuccess['data'];

// Update lesson comment types
export type UpdateLessonCommentRequest =
  (typeof digit-talent.course)[':courseId']['lesson']['comment'][':commentId']['$put'];
export type UpdateLessonCommentResponse = InferResponseType<UpdateLessonCommentRequest>;
export type UpdateLessonCommentSuccess = Extract<UpdateLessonCommentResponse, { success: true }>;
export type UpdateLessonCommentData = UpdateLessonCommentSuccess['data'];

// Payment request types
export type CreatePaymentRequestRequest = (typeof digit-talent.course)[':courseId']['payment-request']['$post'];
export type CreatePaymentRequestResponse = InferResponseType<CreatePaymentRequestRequest>;
export type CreatePaymentRequestSuccess = Extract<CreatePaymentRequestResponse, { success: true }>;
export type PaymentRequestData = CreatePaymentRequestSuccess['data'];

// Get lesson completion types
export type GetLessonCompletionRequest =
  (typeof digit-talent.course)[':courseId']['lesson'][':lessonId']['completion']['$get'];
export type GetLessonCompletionResponse = InferResponseType<GetLessonCompletionRequest> | null;
export type GetLessonCompletionSuccess = Extract<InferResponseType<GetLessonCompletionRequest>, { success: true }>;
export type LessonCompletion = GetLessonCompletionSuccess['data'];

// Update lesson completion types
export type UpdateLessonCompletionRequest =
  (typeof digit-talent.course)[':courseId']['lesson'][':lessonId']['completion']['$put'];
export type UpdateLessonCompletionResponse = InferResponseType<UpdateLessonCompletionRequest>;
export type UpdateLessonCompletionSuccess = Extract<UpdateLessonCompletionResponse, { success: true }>;
export type UpdateLessonCompletionData = UpdateLessonCompletionSuccess['data'];

export type GetLessonWatchProgressRequest =
  (typeof digit-talent.course)[':courseId']['lesson'][':lessonId']['watch-progress']['$get'];
export type GetLessonWatchProgressSuccess = Extract<
  InferResponseType<GetLessonWatchProgressRequest>,
  { success: true }
>;
export type LessonWatchProgress = GetLessonWatchProgressSuccess['data'];

export type UpdateLessonWatchProgressRequest =
  (typeof digit-talent.course)[':courseId']['lesson'][':lessonId']['watch-progress']['$put'];
export type UpdateLessonWatchProgressSuccess = Extract<
  InferResponseType<UpdateLessonWatchProgressRequest>,
  { success: true }
>;
export type LessonWatchProgressUpdate = UpdateLessonWatchProgressSuccess['data'];

// Get lesson history types
export type GetLessonHistoryRequest =
  (typeof digit-talent.course)[':courseId']['lesson'][':lessonId']['history']['$get'];
export type GetLessonHistoryResponse = InferResponseType<GetLessonHistoryRequest> | null;
export type GetLessonHistorySuccess = Extract<InferResponseType<GetLessonHistoryRequest>, { success: true }>;
export type LessonHistory = GetLessonHistorySuccess['data'];

// Lesson language types
export type GetLessonLanguageRequest =
  (typeof digit-talent.course)[':courseId']['lesson'][':lessonId']['language']['$get'];
export type GetLessonLanguageResponse = InferResponseType<GetLessonLanguageRequest> | null;
export type GetLessonLanguageSuccess = Extract<InferResponseType<GetLessonLanguageRequest>, { success: true }>;
export type LessonLanguage = GetLessonLanguageSuccess['data'];

// Exercise types
export type GetExerciseRequest = (typeof digit-talent.course)[':courseId']['exercise'][':exerciseId']['$get'];
export type GetExerciseResponse = InferResponseType<GetExerciseRequest> | null;
export type GetExerciseSuccess = Extract<InferResponseType<GetExerciseRequest>, { success: true }>;

type ApiExercise = GetExerciseSuccess['data'];
export type Exercise = Omit<ApiExercise, 'courseId' | 'sectionId' | 'order'>;

// export type UpdateExercisePayload = Omit<ApiExercise, 'courseId' | 'sectionId' | 'order' | 'questions'> & {
//   courseId?: string | null;
//   sectionId?: string | null;
//   order?: number | null;
//   title?: string;
//   description?: string;
//   lessonId?: string;
//   dueBy?: string;
//   questions?: Exercise['questions'];
// };

export type CreateExerciseRequest = (typeof digit-talent.course)[':courseId']['exercise']['$post'];
export type CreateExerciseFromTemplateRequest =
  (typeof digit-talent.course)[':courseId']['exercise']['from-template']['$post'];
export type CreateExerciseFromTemplateResponse = InferResponseType<CreateExerciseFromTemplateRequest>;
export type CreateExerciseFromTemplateSuccess = Extract<CreateExerciseFromTemplateResponse, { success: true }>;
export type CreateExerciseFromTemplateData = CreateExerciseFromTemplateSuccess['data'];

export type UpdateExerciseRequest = (typeof digit-talent.course)[':courseId']['exercise'][':exerciseId']['$put'];
export type DeleteExerciseRequest = (typeof digit-talent.course)[':courseId']['exercise'][':exerciseId']['$delete'];
export type SubmitExerciseRequest =
  (typeof digit-talent.course)[':courseId']['exercise'][':exerciseId']['submission']['$post'];

// Newsfeed types
export type ListNewsfeedRequest = (typeof digit-talent.course)[':courseId']['newsfeed']['$get'];
export type ListNewsfeedResponse = InferResponseType<ListNewsfeedRequest> | null;
export type ListNewsfeedSuccess = Extract<InferResponseType<ListNewsfeedRequest>, { success: true }>;
export type ListNewsfeedPaginated = ListNewsfeedSuccess['data'];
export type ListNewsfeed = ListNewsfeedPaginated['items'];

export type GetNewsfeedRequest = (typeof digit-talent.course)[':courseId']['newsfeed'][':feedId']['$get'];
export type CreateNewsfeedRequest = (typeof digit-talent.course)[':courseId']['newsfeed']['$post'];
export type UpdateNewsfeedRequest = (typeof digit-talent.course)[':courseId']['newsfeed'][':feedId']['$put'];

export type ReactToNewsfeedRequest = (typeof digit-talent.course)[':courseId']['newsfeed'][':feedId']['react']['$put'];
export type ReactToNewsfeedResponse = InferResponseType<ReactToNewsfeedRequest>;
export type ReactToNewsfeedSuccess = Extract<ReactToNewsfeedResponse, { success: true }>;
export type ReactToNewsfeed = ReactToNewsfeedSuccess['data'];

export type DeleteNewsfeedRequest = (typeof digit-talent.course)[':courseId']['newsfeed'][':feedId']['$delete'];
export type GetNewsfeedCommentsRequest =
  (typeof digit-talent.course)[':courseId']['newsfeed'][':feedId']['comments']['$get'];
export type GetNewsfeedCommentsResponse = InferResponseType<GetNewsfeedCommentsRequest> | null;
export type GetNewsfeedCommentsSuccess = Extract<InferResponseType<GetNewsfeedCommentsRequest>, { success: true }>;
export type NewsfeedCommentsResponse = GetNewsfeedCommentsSuccess['data'];

export type CreateNewsfeedCommentRequest =
  (typeof digit-talent.course)[':courseId']['newsfeed'][':feedId']['comment']['$post'];
export type UpdateNewsfeedCommentRequest =
  (typeof digit-talent.course)[':courseId']['newsfeed']['comment'][':commentId']['$put'];
export type DeleteNewsfeedCommentRequest =
  (typeof digit-talent.course)[':courseId']['newsfeed']['comment'][':commentId']['$delete'];

// Get single newsfeed response types (includes full structure with author)
export type GetNewsfeedResponse = InferResponseType<GetNewsfeedRequest> | null;
export type GetNewsfeedSuccess = Extract<InferResponseType<GetNewsfeedRequest>, { success: true }>;
export type GetNewsfeedData = GetNewsfeedSuccess['data'];

// Extract feed types from API responses
export type Feed = ListNewsfeed[number];

export type NewsfeedComment = NewsfeedCommentsResponse['items'][number];
export type Reaction = NonNullable<Feed['reaction']>;

// Attendance types
// Note: Only POST (upsert) route exists, no GET or PUT routes
export type UpsertAttendanceRequest = (typeof digit-talent.course)[':courseId']['attendance']['$post'];

// Mark types
export type GetMarksRequest = (typeof digit-talent.course)[':courseId']['mark']['$get'];
export type GetMarksResponse = InferResponseType<GetMarksRequest> | null;
export type GetMarksSuccess = Extract<InferResponseType<GetMarksRequest>, { success: true }>;
export type Marks = GetMarksSuccess['data'];

// Submission types — from exercise submissions (mySubmission/allSubmissions)
export type ListExerciseSubmissionsRequest =
  (typeof digit-talent.course)[':courseId']['exercise'][':exerciseId']['submissions']['$get'];
export type ListExerciseSubmissionsSuccess = Extract<
  InferResponseType<ListExerciseSubmissionsRequest>,
  { success: true }
>;
export type ExerciseSubmissionsData = ListExerciseSubmissionsSuccess['data'];

/** Submission item with answers, groupmember. Used in exercise submissions UI and ViewMode. */
export type SubmissionListItem = ExerciseSubmissionsData['allSubmissions'][number];

// List submissions for grading types
export type ListSubmissionsForGradingRequest =
  (typeof digit-talent.course)[':courseId']['submission']['for-grading']['$get'];
export type ListSubmissionsForGradingResponse = InferResponseType<ListSubmissionsForGradingRequest> | null;
export type ListSubmissionsForGradingSuccess = Extract<
  InferResponseType<ListSubmissionsForGradingRequest>,
  { success: true }
>;
export type SubmissionsForGradingData = ListSubmissionsForGradingSuccess['data'];

// Extract types from SubmissionsForGradingData
export type SubmissionSection = SubmissionsForGradingData['sections'][number];
export type SubmissionItem = SubmissionSection['items'][number];
export type SubmissionIdData = SubmissionsForGradingData['submissionIdData'][string];

export type UpdateSubmissionRequest = (typeof digit-talent.course)[':courseId']['submission'][':submissionId']['$put'];
export type DeleteSubmissionRequest =
  (typeof digit-talent.course)[':courseId']['submission'][':submissionId']['$delete'];
export type UpdateSubmissionAnswerRequest =
  (typeof digit-talent.course)[':courseId']['submission'][':submissionId']['answer']['$put'];
export type UpdateSubmissionGradesRequest =
  (typeof digit-talent.course)[':courseId']['submission'][':submissionId']['grades']['$put'];

// Course types
export type CreateCourseRequest = typeof digit-talent.course.$post;
export type GetCourseRequest = (typeof digit-talent.course)[':courseId']['$get'];
export type GetCourseBySlugRequest = (typeof digit-talent.course)['slug'][':slug']['$get'];
export type GetCourseBySlugSuccess = Extract<InferResponseType<GetCourseBySlugRequest>, { success: true }>;
export type GetCourseBySlugData = GetCourseBySlugSuccess['data'];

/** Org snippet returned with course slug payload for org-site flows */
export type CourseSlugPayloadOrg = {
  id: string;
  name: string;
  siteName: string | null;
  theme?: unknown;
};

/** Slug course shape including optional org (RPC unions omit `org` on some branches). */
export type CourseBySlugWithOrg = GetCourseBySlugData & {
  org?: CourseSlugPayloadOrg | null;
};
export type UpdateCourseRequest = (typeof digit-talent.course)[':courseId']['$put'];
export type DeleteCourseRequest = (typeof digit-talent.course)[':courseId']['$delete'];
export type UpdateCourseContentRequest = (typeof digit-talent.course)[':courseId']['content']['$put'];
export type DeleteCourseContentRequest = (typeof digit-talent.course)[':courseId']['content']['$delete'];
export type GetCourseProgressRequest = (typeof digit-talent.course)[':courseId']['progress']['$get'];
export type GetCertificationEvaluationRequest =
  (typeof digit-talent.course)[':courseId']['certification-evaluation']['$get'];
export type GetCertificationEvaluationSuccess = Extract<
  InferResponseType<GetCertificationEvaluationRequest>,
  { success: true }
>;
export type CertificationEvaluationData = GetCertificationEvaluationSuccess['data'];
export type CloneCourseRequest = (typeof digit-talent.course)[':courseId']['clone']['$post'];
export type EnrollCourseRequest = (typeof digit-talent.course)[':courseId']['enroll']['$post'];

// Course response types
export type GetCourseResponse = InferResponseType<GetCourseRequest> | null;
export type GetCourseSuccess = Extract<InferResponseType<GetCourseRequest>, { success: true }>;

type ApiCourse = GetCourseSuccess['data'];

export type CourseMetadata = (NonNullable<ApiCourse['metadata']> extends object
  ? NonNullable<ApiCourse['metadata']>
  : Record<string, unknown>) & {
    isContentGroupingEnabled?: boolean;
    skills?: string[];
    tools?: string[];
  };
export type CourseCertificate =
  NonNullable<ApiCourse['certificate']> extends object
  ? NonNullable<ApiCourse['certificate']>
  : Record<string, unknown>;
export type CourseContent = NonNullable<ApiCourse['content']>;
export type CourseContentSection = CourseContent['sections'][number];
export type CourseContentItem = CourseContent['items'][number];

export type Course = Omit<ApiCourse, 'metadata' | 'lessons' | 'sections' | 'exercises'> & {
  metadata?: CourseMetadata | null;
  certificate?: CourseCertificate | null;
  content: CourseContent;
};

export type UpdateCourseResponse = InferResponseType<UpdateCourseRequest>;
export type UpdateCourseSuccess = Extract<UpdateCourseResponse, { success: true }>;
export type UpdateCourseData = UpdateCourseSuccess['data'];

export type UpdateCourseContentResponse = InferResponseType<UpdateCourseContentRequest>;
export type UpdateCourseContentSuccess = Extract<UpdateCourseContentResponse, { success: true }>;

export type DeleteCourseResponse = InferResponseType<DeleteCourseRequest>;
export type DeleteCourseSuccess = Extract<DeleteCourseResponse, { success: true }>;
export type DeleteCourseData = DeleteCourseSuccess['data'];

export type DeleteCourseContentResponse = InferResponseType<DeleteCourseContentRequest>;
export type DeleteCourseContentSuccess = Extract<DeleteCourseContentResponse, { success: true }>;

export type GetCourseProgressResponse = InferResponseType<GetCourseProgressRequest> | null;
export type GetCourseProgressSuccess = Extract<InferResponseType<GetCourseProgressRequest>, { success: true }>;
export type CourseProgress = GetCourseProgressSuccess['data'];

// Course Members types
export type ListPeopleRequest = (typeof digit-talent.course)[':courseId']['members']['$get'];
export type ListPeopleResponse = InferResponseType<ListPeopleRequest> | null;
export type ListPeopleSuccess = Extract<InferResponseType<ListPeopleRequest>, { success: true }>;
export type CourseMembers = ListPeopleSuccess['data'];
export type CourseMember = CourseMembers[number];

export type AddPeopleRequest = (typeof digit-talent.course)[':courseId']['members']['$post'];
export type AddPeopleResponse = InferResponseType<AddPeopleRequest>;
export type AddPeopleSuccess = Extract<AddPeopleResponse, { success: true }>;
export type AddPeopleData = AddPeopleSuccess['data'];

export type CreateStudentInviteRequest = (typeof digit-talent.course)[':courseId']['invites']['$post'];
export type CreateStudentInviteResponse = InferResponseType<CreateStudentInviteRequest>;
export type CreateStudentInviteSuccess = Extract<CreateStudentInviteResponse, { success: true }>;
export type CreateStudentInviteData = CreateStudentInviteSuccess['data'];

export type ListStudentInvitesRequest = (typeof digit-talent.course)[':courseId']['invites']['$get'];
export type ListStudentInvitesResponse = InferResponseType<ListStudentInvitesRequest>;
export type ListStudentInvitesSuccess = Extract<ListStudentInvitesResponse, { success: true }>;
export type ListStudentInvitesData = ListStudentInvitesSuccess['data'];
export type StudentInviteListItem = ListStudentInvitesData[number];

export type RevokeStudentInviteRequest =
  (typeof digit-talent.course)[':courseId']['invites'][':inviteId']['revoke']['$post'];
export type RevokeStudentInviteResponse = InferResponseType<RevokeStudentInviteRequest>;
export type RevokeStudentInviteSuccess = Extract<RevokeStudentInviteResponse, { success: true }>;
export type RevokeStudentInviteData = RevokeStudentInviteSuccess['data'];

export type GetStudentInviteAuditRequest =
  (typeof digit-talent.course)[':courseId']['invites'][':inviteId']['audit']['$get'];
export type GetStudentInviteAuditResponse = InferResponseType<GetStudentInviteAuditRequest>;
export type GetStudentInviteAuditSuccess = Extract<GetStudentInviteAuditResponse, { success: true }>;
export type StudentInviteAuditData = GetStudentInviteAuditSuccess['data'];
export type StudentInviteAuditItem = StudentInviteAuditData[number];

export type UpdatePeopleRequest = (typeof digit-talent.course)[':courseId']['members'][':memberId']['$put'];
export type UpdatePeopleResponse = InferResponseType<UpdatePeopleRequest>;
export type UpdatePeopleSuccess = Extract<UpdatePeopleResponse, { success: true }>;
export type UpdatePeopleData = UpdatePeopleSuccess['data'];

export type DeletePeopleRequest = (typeof digit-talent.course)[':courseId']['members'][':memberId']['$delete'];
export type DeletePeopleResponse = InferResponseType<DeletePeopleRequest>;
export type DeletePeopleSuccess = Extract<DeletePeopleResponse, { success: true }>;
export type DeletePeopleData = DeletePeopleSuccess['data'];

export type GetUserCourseAnalyticsRequest =
  (typeof digit-talent.course)[':courseId']['members'][':userId']['analytics']['$get'];
export type GetUserCourseAnalyticsResponse = InferResponseType<GetUserCourseAnalyticsRequest>;
export type GetUserCourseAnalyticsSuccess = Extract<GetUserCourseAnalyticsResponse, { success: true }>;
export type UserCourseAnalytics = GetUserCourseAnalyticsSuccess['data'];

export type ResetMemberCourseProgressRequest =
  (typeof digit-talent.course)[':courseId']['members'][':memberId']['reset-progress']['$post'];
export type ResetMemberCourseProgressResponse = InferResponseType<ResetMemberCourseProgressRequest>;
export type ResetMemberCourseProgressSuccess = Extract<ResetMemberCourseProgressResponse, { success: true }>;
export type ResetMemberCourseProgressSummary = ResetMemberCourseProgressSuccess['data'];

export type GetCourseAnalyticsRequest = (typeof digit-talent.course)[':courseId']['analytics']['$get'];
export type GetCourseAnalyticsResponse = InferResponseType<GetCourseAnalyticsRequest>;
export type GetCourseAnalyticsSuccess = Extract<GetCourseAnalyticsResponse, { success: true }>;
export type CourseAnalytics = GetCourseAnalyticsSuccess['data'];

export type GetCourseComplianceOverviewRequest = (typeof digit-talent.course)[':courseId']['compliance']['$get'];
export type GetCourseComplianceOverviewResponse = InferResponseType<GetCourseComplianceOverviewRequest>;
export type GetCourseComplianceOverviewSuccess = Extract<GetCourseComplianceOverviewResponse, { success: true }>;
export type CourseComplianceOverview = GetCourseComplianceOverviewSuccess['data'];
export type CourseComplianceLearner = CourseComplianceOverview['learners'][number];

export type GetLearnerComplianceHistoryRequest =
  (typeof digit-talent.course)[':courseId']['compliance']['learners'][':profileId']['$get'];
export type GetLearnerComplianceHistoryResponse = InferResponseType<GetLearnerComplianceHistoryRequest>;
export type GetLearnerComplianceHistorySuccess = Extract<GetLearnerComplianceHistoryResponse, { success: true }>;
export type LearnerComplianceHistory = GetLearnerComplianceHistorySuccess['data'];
export type LearnerComplianceRecord = LearnerComplianceHistory['history'][number];

export type ResetCourseComplianceRequest = (typeof digit-talent.course)[':courseId']['compliance']['reset']['$post'];
export type ResetCourseComplianceResponse = InferResponseType<ResetCourseComplianceRequest>;
export type ResetCourseComplianceSuccess = Extract<ResetCourseComplianceResponse, { success: true }>;

export type ExtendCourseComplianceRequest = (typeof digit-talent.course)[':courseId']['compliance']['extend']['$post'];
export type ExtendCourseComplianceResponse = InferResponseType<ExtendCourseComplianceRequest>;
export type ExtendCourseComplianceSuccess = Extract<ExtendCourseComplianceResponse, { success: true }>;

export type WaiveCourseComplianceRequest = (typeof digit-talent.course)[':courseId']['compliance']['waive']['$post'];
export type WaiveCourseComplianceResponse = InferResponseType<WaiveCourseComplianceRequest>;
export type WaiveCourseComplianceSuccess = Extract<WaiveCourseComplianceResponse, { success: true }>;

// Derived types from Lesson
export type LessonVideoType = NonNullable<Lesson['videos']>[number]['type'];
export type LessonDocument = NonNullable<Lesson['documents']>[number];

// Derived types from Course metadata
export type Tabs = NonNullable<NonNullable<Course['metadata']>['lessonTabsOrder']>[number];
export type Review = NonNullable<NonNullable<Course['metadata']>['reviews']>[number];

/** Submission answer element (from API). Used when formatting answers by question name. */
export type SubmissionAnswer = NonNullable<SubmissionListItem['answers']>[number];

// Exercise template types
export type GetAllTemplatesMetadataRequest = (typeof digit-talent.course)[':courseId']['exercise']['template']['$get'];
export type GetAllTemplatesMetadataSuccess = Extract<
  InferResponseType<GetAllTemplatesMetadataRequest>,
  { success: true }
>;
export type GetAllTemplatesMetadataData = GetAllTemplatesMetadataSuccess['data'];

export type GetTemplateByTagRequest =
  (typeof digit-talent.course)[':courseId']['exercise']['template']['tag'][':tag']['$get'];
export type GetTemplateByTagSuccess = Extract<InferResponseType<GetTemplateByTagRequest>, { success: true }>;
export type GetTemplateByTagData = GetTemplateByTagSuccess['data'];

export type GetTemplateByIdRequest = (typeof digit-talent.course)[':courseId']['exercise']['template'][':id']['$get'];
export type GetTemplateByIdSuccess = Extract<InferResponseType<GetTemplateByIdRequest>, { success: true }>;
export type GetTemplateByIdData = GetTemplateByIdSuccess['data'];

// Presign types
export type DocumentUploadPresignRequest = (typeof digit-talent.course)['presign']['document']['upload']['$post'];
export type DocumentUploadPresignSuccess = Extract<InferResponseType<DocumentUploadPresignRequest>, { success: true }>;

export type DocumentDownloadPresignRequest = (typeof digit-talent.course)['presign']['document']['download']['$post'];
export type DocumentDownloadPresignSuccess = Extract<
  InferResponseType<DocumentDownloadPresignRequest>,
  { success: true }
>;

export type VideoUploadPresignRequest = (typeof digit-talent.course)['presign']['video']['upload']['$post'];
export type VideoUploadPresignSuccess = Extract<InferResponseType<VideoUploadPresignRequest>, { success: true }>;

export type VideoDownloadPresignRequest = (typeof digit-talent.course)['presign']['video']['download']['$post'];
export type VideoDownloadPresignSuccess = Extract<InferResponseType<VideoDownloadPresignRequest>, { success: true }>;

export type VideoRecordingUploadInitRequest =
  (typeof digit-talent.course)[':courseId']['exercise'][':exerciseId']['question'][':questionId']['video-recording']['upload']['init']['$post'];
export type VideoRecordingUploadCompleteRequest =
  (typeof digit-talent.course)[':courseId']['exercise'][':exerciseId']['question'][':questionId']['video-recording']['upload']['complete']['$post'];
export type VideoRecordingPlaybackRequest =
  (typeof digit-talent.course)[':courseId']['exercise'][':exerciseId']['submission'][':submissionId']['question'][':questionId']['video-recording']['playback']['$get'];
