import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Client, Workflow, RunEntry, UserProfile } from '../backend';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    }
  });
}

// Client Queries
export function useGetClients() {
  const { actor, isFetching } = useActor();

  return useQuery<Client[]>({
    queryKey: ['clients'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getClients();
    },
    enabled: !!actor && !isFetching
  });
}

export function useGetClient(clientId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Client>({
    queryKey: ['client', clientId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getClient(clientId);
    },
    enabled: !!actor && !isFetching && !!clientId
  });
}

export function useCreateClient() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (client: Client) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createClient(client);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });
}

export function useUpdateClient() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ clientId, client }: { clientId: string; client: Client }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateClient(clientId, client);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['client', variables.clientId] });
    }
  });
}

export function useDeleteClient() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (clientId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteClient(clientId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });
}

// Workflow Queries
export function useGetWorkflows(clientId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Workflow[]>({
    queryKey: ['workflows', clientId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getWorkflows(clientId);
    },
    enabled: !!actor && !isFetching && !!clientId
  });
}

export function useGetWorkflow(clientId: string, workflowId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Workflow>({
    queryKey: ['workflow', clientId, workflowId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getWorkflow(clientId, workflowId);
    },
    enabled: !!actor && !isFetching && !!clientId && !!workflowId
  });
}

export function useCreateWorkflow() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ clientId, workflow }: { clientId: string; workflow: Workflow }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createWorkflow(clientId, workflow);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['workflows', variables.clientId] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });
}

export function useUpdateWorkflow() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      clientId,
      workflowId,
      workflow
    }: {
      clientId: string;
      workflowId: string;
      workflow: Workflow;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateWorkflow(clientId, workflowId, workflow);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['workflows', variables.clientId] });
      queryClient.invalidateQueries({ queryKey: ['workflow', variables.clientId, variables.workflowId] });
    }
  });
}

export function useDeleteWorkflow() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ clientId, workflowId }: { clientId: string; workflowId: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteWorkflow(clientId, workflowId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['workflows', variables.clientId] });
    }
  });
}

// Run Queries
export function useGetWorkflowRuns(workflowId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<RunEntry[]>({
    queryKey: ['runs', workflowId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getWorkflowRuns(workflowId);
    },
    enabled: !!actor && !isFetching && !!workflowId
  });
}

export function useCreateWorkflowRun() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ workflowId, run }: { workflowId: string; run: RunEntry }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createWorkflowRun(workflowId, run);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['runs', variables.workflowId] });
    }
  });
}

export function useUpdateWorkflowRun() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      workflowId,
      runId,
      run
    }: {
      workflowId: string;
      runId: string;
      run: RunEntry;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateWorkflowRun(workflowId, runId, run);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['runs', variables.workflowId] });
    }
  });
}
