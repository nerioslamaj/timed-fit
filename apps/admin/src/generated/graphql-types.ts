export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
};

/** Admin CRM namespace root; nest admin-only fields under this type. */
export type Admin = {
  __typename?: 'Admin';
  /** Liveness probe for the admin namespace. */
  health: Scalars['String']['output'];
};

/** Root write operations for mobile and admin clients. */
export type Mutation = {
  __typename?: 'Mutation';
  /** Exchange a refresh token for a new access/refresh token pair. Public. */
  refreshSession: RefreshSessionResult;
  /** Send a magic-link email for passwordless sign-in. Optional audience scopes the intended role. */
  sendMagicLink: SendMagicLinkResult;
  /** Verify a one-time password from email and return session tokens. Optional audience scopes the intended role. */
  verifyOtp: VerifyOtpResult;
};


/** Root write operations for mobile and admin clients. */
export type MutationRefreshSessionArgs = {
  refreshToken: Scalars['String']['input'];
};


/** Root write operations for mobile and admin clients. */
export type MutationSendMagicLinkArgs = {
  audience?: InputMaybe<ProfileRole>;
  email: Scalars['String']['input'];
  redirectTo?: InputMaybe<Scalars['String']['input']>;
};


/** Root write operations for mobile and admin clients. */
export type MutationVerifyOtpArgs = {
  audience?: InputMaybe<ProfileRole>;
  email: Scalars['String']['input'];
  token: Scalars['String']['input'];
};

/** Relay connection page metadata for cursor-based pagination. */
export type PageInfo = {
  __typename?: 'PageInfo';
  /** Cursor of the last edge in this page, if any. */
  endCursor?: Maybe<Scalars['String']['output']>;
  /** True when another page exists after the current edges. */
  hasNextPage: Scalars['Boolean']['output'];
  /** True when another page exists before the current edges. */
  hasPreviousPage: Scalars['Boolean']['output'];
  /** Cursor of the first edge in this page, if any. */
  startCursor?: Maybe<Scalars['String']['output']>;
};

/** Athlete or admin user profile. Subscription status will be a field later, not a role. */
export type Profile = {
  __typename?: 'Profile';
  /** Account email address. */
  email: Scalars['String']['output'];
  /** Stable profile id (matches auth user id). */
  id: Scalars['ID']['output'];
  /** Roles granted to this profile (ADMIN, ATHLETE). */
  roles: Array<ProfileRole>;
};

/** Application role stored on a profile; a profile may have multiple roles. */
export type ProfileRole =
  | 'ADMIN'
  | 'ATHLETE';

/** Root read operations for mobile and admin clients. */
export type Query = {
  __typename?: 'Query';
  /** Admin CRM namespace entry point. */
  admin: Admin;
  /** Liveness probe; returns a simple status string. Public. */
  health?: Maybe<Scalars['String']['output']>;
  /** Authenticated viewer's own profile. */
  me?: Maybe<Profile>;
};

/** Result of refreshing the session. No auth required (uses refresh token in input). */
export type RefreshSessionResult = {
  __typename?: 'RefreshSessionResult';
  /** New short-lived access token. */
  accessToken?: Maybe<Scalars['String']['output']>;
  /** Optional human-readable status or error message. */
  message?: Maybe<Scalars['String']['output']>;
  /** New refresh token to store client-side. */
  refreshToken?: Maybe<Scalars['String']['output']>;
  /** True when new tokens were issued. */
  success: Scalars['Boolean']['output'];
};

/** Result of requesting a magic-link email for passwordless sign-in. */
export type SendMagicLinkResult = {
  __typename?: 'SendMagicLinkResult';
  /** Optional human-readable status or error message. */
  message?: Maybe<Scalars['String']['output']>;
  /** True when the magic-link email was accepted for delivery. */
  success: Scalars['Boolean']['output'];
};

/** Result of verifying an email OTP; includes session tokens on success. */
export type VerifyOtpResult = {
  __typename?: 'VerifyOtpResult';
  /** Short-lived access token for authenticated GraphQL requests. */
  accessToken?: Maybe<Scalars['String']['output']>;
  /** Optional human-readable status or error message. */
  message?: Maybe<Scalars['String']['output']>;
  /** Long-lived refresh token used with refreshSession. */
  refreshToken?: Maybe<Scalars['String']['output']>;
  /** True when the OTP was valid and a session was created. */
  success: Scalars['Boolean']['output'];
};

export type MeQueryVariables = Exact<{ [key: string]: never; }>;


export type MeQuery = { __typename?: 'Query', me?: { __typename?: 'Profile', id: string, email: string, roles: Array<ProfileRole> } | null };

export type AdminHealthQueryVariables = Exact<{ [key: string]: never; }>;


export type AdminHealthQuery = { __typename?: 'Query', admin: { __typename?: 'Admin', health: string } };

export type SendMagicLinkMutationVariables = Exact<{
  email: Scalars['String']['input'];
  audience?: InputMaybe<ProfileRole>;
}>;


export type SendMagicLinkMutation = { __typename?: 'Mutation', sendMagicLink: { __typename?: 'SendMagicLinkResult', success: boolean, message?: string | null } };

export type VerifyOtpMutationVariables = Exact<{
  email: Scalars['String']['input'];
  token: Scalars['String']['input'];
  audience?: InputMaybe<ProfileRole>;
}>;


export type VerifyOtpMutation = { __typename?: 'Mutation', verifyOtp: { __typename?: 'VerifyOtpResult', success: boolean, message?: string | null, accessToken?: string | null, refreshToken?: string | null } };
