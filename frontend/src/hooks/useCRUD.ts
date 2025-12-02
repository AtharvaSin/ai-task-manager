/**
 * Generic CRUD hook for managing entity operations with React Query.
 *
 * Abstracts common patterns found across pages:
 * - List query with caching
 * - Create/Update/Delete mutations with optimistic updates
 * - Toast notifications on success/error
 * - Query invalidation
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

/**
 * Generic service interface that all entity services should implement.
 */
export interface CRUDService<T, CreateData, UpdateData> {
  list: () => Promise<T[]>;
  create: (data: CreateData) => Promise<T>;
  update: (id: number, data: UpdateData) => Promise<T>;
  delete: (id: number) => Promise<void>;
}

/**
 * Configuration options for useCRUD hook.
 */
export interface UseCRUDOptions<T> {
  /** Unique query key for React Query caching */
  queryKey: string;
  /** Human-readable entity name for toast messages */
  entityName: string;
  /** Callback when create succeeds */
  onCreateSuccess?: (item: T) => void;
  /** Callback when update succeeds */
  onUpdateSuccess?: (item: T) => void;
  /** Callback when delete succeeds */
  onDeleteSuccess?: () => void;
  /** Custom success message for create (receives created item) */
  createSuccessMessage?: (item: T) => string;
  /** Custom success message for update (receives updated item) */
  updateSuccessMessage?: (item: T) => string;
  /** Custom success message for delete */
  deleteSuccessMessage?: string;
}

/**
 * Return type for useCRUD hook.
 */
export interface UseCRUDReturn<T, CreateData, UpdateData> {
  /** List of all entities */
  items: T[];
  /** Whether the list is loading */
  isLoading: boolean;
  /** Whether the list is being refetched */
  isFetching: boolean;
  /** Create mutation */
  createMutation: ReturnType<typeof useMutation<T, Error, CreateData>>;
  /** Update mutation */
  updateMutation: ReturnType<typeof useMutation<T, Error, { id: number; data: UpdateData }>>;
  /** Delete mutation */
  deleteMutation: ReturnType<typeof useMutation<void, Error, number>>;
  /** Helper to create an item */
  create: (data: CreateData) => void;
  /** Helper to update an item */
  update: (id: number, data: UpdateData) => void;
  /** Helper to delete an item */
  remove: (id: number) => void;
  /** Manually refetch the list */
  refetch: () => void;
}

/**
 * Generic CRUD hook that provides list, create, update, and delete operations
 * with React Query integration and toast notifications.
 *
 * @example
 * ```tsx
 * const { items: tasks, create, update, remove, isLoading } = useCRUD(
 *   taskService,
 *   {
 *     queryKey: "tasks",
 *     entityName: "Task",
 *     onCreateSuccess: (task) => closeModal(),
 *   }
 * );
 * ```
 */
export function useCRUD<T extends { id: number }, CreateData, UpdateData>(
  service: CRUDService<T, CreateData, UpdateData>,
  options: UseCRUDOptions<T>
): UseCRUDReturn<T, CreateData, UpdateData> {
  const queryClient = useQueryClient();
  const {
    queryKey,
    entityName,
    onCreateSuccess,
    onUpdateSuccess,
    onDeleteSuccess,
    createSuccessMessage,
    updateSuccessMessage,
    deleteSuccessMessage,
  } = options;

  // List query
  const {
    data: items = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: [queryKey],
    queryFn: service.list,
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: service.create,
    onSuccess: (item) => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      const message = createSuccessMessage
        ? createSuccessMessage(item)
        : `${entityName} created`;
      toast.success(message);
      onCreateSuccess?.(item);
    },
    onError: (error: Error) => {
      toast.error(`Failed to create ${entityName.toLowerCase()}`, {
        description: error.message,
      });
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateData }) =>
      service.update(id, data),
    onSuccess: (item) => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      const message = updateSuccessMessage
        ? updateSuccessMessage(item)
        : `${entityName} updated`;
      toast.success(message);
      onUpdateSuccess?.(item);
    },
    onError: (error: Error) => {
      toast.error(`Failed to update ${entityName.toLowerCase()}`, {
        description: error.message,
      });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: service.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      toast.success(deleteSuccessMessage || `${entityName} deleted`);
      onDeleteSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete ${entityName.toLowerCase()}`, {
        description: error.message,
      });
    },
  });

  // Helper functions
  const create = (data: CreateData) => createMutation.mutate(data);
  const update = (id: number, data: UpdateData) =>
    updateMutation.mutate({ id, data });
  const remove = (id: number) => deleteMutation.mutate(id);

  return {
    items,
    isLoading,
    isFetching,
    createMutation,
    updateMutation,
    deleteMutation,
    create,
    update,
    remove,
    refetch: () => refetch(),
  };
}

/**
 * Hook for managing editing state with a generic entity.
 *
 * @example
 * ```tsx
 * const { editingItem, startEdit, stopEdit, isEditing } = useEditState<Task>();
 * ```
 */
export function useEditState<T extends { id: number }>() {
  const [editingItem, setEditingItem] = useState<T | null>(null);

  return {
    editingItem,
    isEditing: editingItem !== null,
    editingId: editingItem?.id ?? null,
    startEdit: (item: T) => setEditingItem(item),
    stopEdit: () => setEditingItem(null),
  };
}

// Need to import useState for useEditState
import { useState } from "react";
