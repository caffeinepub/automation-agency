import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Workflow {
    id: string;
    status: WorkflowStatus;
    integrationConfig: string;
    name: string;
    createdAt: bigint;
    description: string;
    updatedAt: bigint;
    integrationType: IntegrationType;
    category: WorkflowCategory;
}
export interface Client {
    name: string;
    createdAt: bigint;
    updatedAt: bigint;
    notes: string;
    contactEmail: string;
}
export interface RunEntry {
    id: string;
    startTime: bigint;
    status: RunStatus;
    output: string;
    endTime?: bigint;
    notes: string;
    workflowId: string;
}
export interface UserProfile {
    name: string;
}
export enum IntegrationType {
    customScript = "customScript",
    webhook = "webhook"
}
export enum RunStatus {
    success = "success",
    failed = "failed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum WorkflowCategory {
    leadGenerationAutomation = "leadGenerationAutomation",
    emailAutomation = "emailAutomation",
    invoicingAutomation = "invoicingAutomation"
}
export enum WorkflowStatus {
    active = "active",
    draft = "draft",
    paused = "paused"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createClient(client: Client): Promise<void>;
    createWorkflow(clientId: string, workflow: Workflow): Promise<void>;
    createWorkflowRun(workflowId: string, run: RunEntry): Promise<void>;
    deleteClient(clientId: string): Promise<void>;
    deleteWorkflow(clientId: string, workflowId: string): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getClient(clientId: string): Promise<Client>;
    getClients(): Promise<Array<Client>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWorkflow(clientId: string, workflowId: string): Promise<Workflow>;
    getWorkflowRuns(workflowId: string): Promise<Array<RunEntry>>;
    getWorkflows(clientId: string): Promise<Array<Workflow>>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateClient(clientId: string, updatedClient: Client): Promise<void>;
    updateWorkflow(clientId: string, workflowId: string, updatedWorkflow: Workflow): Promise<void>;
    updateWorkflowRun(workflowId: string, runId: string, updatedRun: RunEntry): Promise<void>;
}
