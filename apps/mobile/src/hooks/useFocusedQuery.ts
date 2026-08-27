import type {
  DocumentNode,
  OperationVariables,
  TypedDocumentNode,
} from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import type { QueryHookOptions, QueryResult } from '@apollo/client/react';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

export type UseFocusedQueryOptions<TData, TVariables extends OperationVariables> =
  QueryHookOptions<TData, TVariables> & {
    focused?: boolean;
  };

export type FocusedQueryResult<
  TData,
  TVariables extends OperationVariables = OperationVariables,
> = Omit<QueryResult<TData, TVariables>, 'data'> & {
  data?: TData;
};

function useScreenFocused(): boolean {
  const [isFocused, setIsFocused] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, []),
  );

  return isFocused;
}

export function useFocusedQuery<
  TData = unknown,
  TVariables extends OperationVariables = OperationVariables,
>(
  query: DocumentNode | TypedDocumentNode<TData, TVariables>,
  options?: UseFocusedQueryOptions<TData, TVariables>,
): FocusedQueryResult<TData, TVariables> {
  const screenFocused = useScreenFocused();
  const { focused: enableFocusSkip = true, skip, fetchPolicy, nextFetchPolicy, ...rest } =
    options ?? {};

  const skipWhenUnfocused = enableFocusSkip && !screenFocused;

  return useQuery<TData, TVariables>(query, {
    ...rest,
    fetchPolicy: fetchPolicy ?? 'cache-and-network',
    nextFetchPolicy: nextFetchPolicy ?? 'cache-and-network',
    skip: Boolean(skip) || skipWhenUnfocused,
  } as QueryHookOptions<TData, TVariables>) as FocusedQueryResult<TData, TVariables>;
}
