/**
 * Custom hook for AI operations that integrates with the global AI loading indicator.
 *
 * Wraps React Query's useMutation to automatically register/unregister operations
 * with the global aiLoadingStore, providing visual feedback when AI tasks are running.
 *
 * @example
 * ```tsx
 * const parseMutation = useAIOperation({
 *   type: 'parse-task',
 *   message: 'Parsing task...',
 *   mutationFn: (text: string) => aiService.parseTask(text),
 *   onSuccess: (data) => {
 *     setParsedPreview(data);
 *   },
 * });
 *
 * // Usage remains the same as useMutation
 * parseMutation.mutate(input);
 * ```
 */

import { useMutation } from "@tanstack/react-query";
import type { UseMutationOptions } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import {
  useAILoadingStore,
  type AIOperationType,
  AI_OPERATION_MESSAGES,
} from "@/store/aiLoadingStore";

export interface UseAIOperationOptions<
  TData,
  TError,
  TVariables,
  TContext
> extends Omit<
    UseMutationOptions<TData, TError, TVariables, TContext>,
    "mutationFn"
  > {
  /** Type of AI operation for categorization */
  type: AIOperationType;
  /** Custom message to display (defaults to AI_OPERATION_MESSAGES[type]) */
  message?: string;
  /** The mutation function */
  mutationFn: (variables: TVariables) => Promise<TData>;
  /** Optional identifier for the source component */
  sourceComponent?: string;
}

export function useAIOperation<
  TData,
  TError = Error,
  TVariables = void,
  TContext = unknown
>({
  type,
  message,
  mutationFn,
  sourceComponent,
  onMutate,
  onSuccess,
  onError,
  onSettled,
  ...options
}: UseAIOperationOptions<TData, TError, TVariables, TContext>) {
  const { startOperation, endOperation } = useAILoadingStore();
  const operationIdRef = useRef<string | null>(null);

  // Cleanup on unmount to prevent orphaned operations
  useEffect(() => {
    return () => {
      if (operationIdRef.current) {
        endOperation(operationIdRef.current);
        operationIdRef.current = null;
      }
    };
  }, [endOperation]);

  const mutation = useMutation<TData, TError, TVariables, TContext>({
    mutationFn: async (variables: TVariables) => {
      // Register operation with global store
      operationIdRef.current = startOperation({
        type,
        message: message || AI_OPERATION_MESSAGES[type],
        sourceComponent,
      });

      return mutationFn(variables);
    },
    onMutate: async (variables) => {
      // Call user's onMutate if provided
      if (onMutate) {
        return onMutate(variables);
      }
      return undefined as TContext;
    },
    onSuccess: (data, variables, context) => {
      // Call user's onSuccess handler
      onSuccess?.(data, variables, context);
    },
    onError: (error, variables, context) => {
      // Call user's onError handler
      onError?.(error, variables, context);
    },
    onSettled: (data, error, variables, context) => {
      // Cleanup: onSettled runs after both success and error,
      // so we only need to clean up here (not in onSuccess/onError)
      if (operationIdRef.current) {
        endOperation(operationIdRef.current);
        operationIdRef.current = null;
      }
      onSettled?.(data, error, variables, context);
    },
    ...options,
  });

  return mutation;
}

export default useAIOperation;
