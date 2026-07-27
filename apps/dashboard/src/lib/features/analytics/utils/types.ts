import { digitTalent, type InferResponseType } from '$lib/utils/services/api';

export type LandingStatsRequest = (typeof digitTalent.dash)['landing-stats']['$get'];
export type CountryBreakdownRequest = (typeof digitTalent.dash)['country-breakdown']['$get'];
export type CourseFunnelRequest = (typeof digitTalent.dash)['course-funnel']['$get'];
export type PopularTypesRequest = (typeof digitTalent.dash)['popular-types']['$get'];

export type LandingStatsSuccess = Extract<InferResponseType<LandingStatsRequest>, { success: true }>;
export type CountryBreakdownSuccess = Extract<InferResponseType<CountryBreakdownRequest>, { success: true }>;
export type CourseFunnelSuccess = Extract<InferResponseType<CourseFunnelRequest>, { success: true }>;
export type PopularTypesSuccess = Extract<InferResponseType<PopularTypesRequest>, { success: true }>;

export type LandingStatsData = LandingStatsSuccess['data'];
export type CountryBreakdownData = CountryBreakdownSuccess['data'];
export type CourseFunnelData = CourseFunnelSuccess['data'];
export type PopularTypesData = PopularTypesSuccess['data'];

export type AnalyticsRange = 7 | 30 | 90;
