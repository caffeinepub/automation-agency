import Time "mo:core/Time";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Bool "mo:core/Bool";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Int "mo:core/Int";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profiles
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // Data storage - all keyed by Principal for user isolation
  let clientsData = Map.empty<Principal, Map.Map<Text, Client>>();
  let workflowsData = Map.empty<Principal, Map.Map<Text, List.List<Workflow>>>();
  let runsData = Map.empty<Principal, Map.Map<Text, List.List<RunEntry>>>();

  public type Client = {
    name : Text;
    contactEmail : Text;
    notes : Text;
    createdAt : Int;
    updatedAt : Int;
  };

  module Client {
    public func compare(client1 : Client, client2 : Client) : Order.Order {
      Text.compare(client1.name, client2.name);
    };
  };

  public type Workflow = {
    id : Text;
    name : Text;
    category : WorkflowCategory;
    status : WorkflowStatus;
    description : Text;
    integrationType : IntegrationType;
    integrationConfig : Text;
    createdAt : Int;
    updatedAt : Int;
  };

  module Workflow {
    public func compare(workflow1 : Workflow, workflow2 : Workflow) : Order.Order {
      switch (Text.compare(workflow1.name, workflow2.name)) {
        case (#equal) { Text.compare(workflow1.id, workflow2.id) };
        case (order) { order };
      };
    };
  };

  public type WorkflowCategory = {
    #emailAutomation;
    #invoicingAutomation;
    #leadGenerationAutomation;
  };

  public type WorkflowStatus = {
    #draft;
    #active;
    #paused;
  };

  public type IntegrationType = {
    #webhook;
    #customScript;
  };

  public type ClientWithWorkflows = {
    client : Client;
    workflows : [Workflow];
  };

  public type RunEntry = {
    id : Text;
    workflowId : Text;
    startTime : Int;
    endTime : ?Int;
    status : RunStatus;
    notes : Text;
    output : Text;
  };

  module RunEntry {
    public func compare(run1 : RunEntry, run2 : RunEntry) : Order.Order {
      Int.compare(run2.startTime, run1.startTime);
    };
  };

  public type RunStatus = {
    #success;
    #failed;
  };

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Internal helper functions
  func getClientsInternal(principal : Principal) : Map.Map<Text, Client> {
    switch (clientsData.get(principal)) {
      case (null) {
        let newMap = Map.empty<Text, Client>();
        clientsData.add(principal, newMap);
        newMap;
      };
      case (?map) { map };
    };
  };

  func getClientInternal(clientId : Text, principal : Principal) : Client {
    let clients = getClientsInternal(principal);
    switch (clients.get(clientId)) {
      case (null) {
        Runtime.trap("Client not found");
      };
      case (?client) { client };
    };
  };

  func getWorkflowsInternal(clientId : Text, principal : Principal) : List.List<Workflow> {
    switch (workflowsData.get(principal)) {
      case (null) {
        let newMap = Map.empty<Text, List.List<Workflow>>();
        workflowsData.add(principal, newMap);
        List.empty<Workflow>();
      };
      case (?map) {
        switch (map.get(clientId)) {
          case (null) { List.empty<Workflow>() };
          case (?workflows) { workflows };
        };
      };
    };
  };

  func saveWorkflowsInternal(clientId : Text, workflows : List.List<Workflow>, principal : Principal) {
    switch (workflowsData.get(principal)) {
      case (null) {
        let newMap = Map.empty<Text, List.List<Workflow>>();
        newMap.add(clientId, workflows);
        workflowsData.add(principal, newMap);
      };
      case (?map) {
        map.add(clientId, workflows);
      };
    };
  };

  func getRunsInternal(workflowId : Text, principal : Principal) : List.List<RunEntry> {
    switch (runsData.get(principal)) {
      case (null) {
        let newMap = Map.empty<Text, List.List<RunEntry>>();
        runsData.add(principal, newMap);
        List.empty<RunEntry>();
      };
      case (?map) {
        switch (map.get(workflowId)) {
          case (null) { List.empty<RunEntry>() };
          case (?runs) { runs };
        };
      };
    };
  };

  func saveRunsInternal(workflowId : Text, runs : List.List<RunEntry>, principal : Principal) {
    switch (runsData.get(principal)) {
      case (null) {
        let newMap = Map.empty<Text, List.List<RunEntry>>();
        newMap.add(workflowId, runs);
        runsData.add(principal, newMap);
      };
      case (?map) {
        map.add(workflowId, runs);
      };
    };
  };

  // Client CRUD operations
  public query ({ caller }) func getClients() : async [Client] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view clients");
    };
    let clients = getClientsInternal(caller);
    clients.values().toArray();
  };

  public query ({ caller }) func getClient(clientId : Text) : async Client {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view clients");
    };
    getClientInternal(clientId, caller);
  };

  public shared ({ caller }) func createClient(client : Client) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create clients");
    };
    let clientsMap = getClientsInternal(caller);
    let newClient : Client = {
      client with
      createdAt = Time.now();
      updatedAt = Time.now();
    };
    clientsMap.add(newClient.name, newClient);
  };

  public shared ({ caller }) func updateClient(clientId : Text, updatedClient : Client) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update clients");
    };
    let clientsMap = getClientsInternal(caller);
    if (not clientsMap.containsKey(clientId)) {
      Runtime.trap("Client not found");
    };
    let client : Client = {
      updatedClient with
      updatedAt = Time.now();
    };
    clientsMap.add(clientId, client);
  };

  public shared ({ caller }) func deleteClient(clientId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete clients");
    };
    let clients = getClientsInternal(caller);
    if (not clients.containsKey(clientId)) {
      Runtime.trap("Client not found");
    };
    clients.remove(clientId);
  };

  // Workflow CRUD operations
  public query ({ caller }) func getWorkflows(clientId : Text) : async [Workflow] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view workflows");
    };
    // Verify client ownership
    ignore getClientInternal(clientId, caller);
    let workflows = getWorkflowsInternal(clientId, caller);
    let workflowsArray = workflows.toArray();
    workflowsArray.sort();
  };

  public query ({ caller }) func getWorkflow(clientId : Text, workflowId : Text) : async Workflow {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view workflows");
    };
    // Verify client ownership
    ignore getClientInternal(clientId, caller);
    let workflows = getWorkflowsInternal(clientId, caller);
    switch (workflows.find(func(w : Workflow) : Bool { w.id == workflowId })) {
      case (null) { Runtime.trap("Workflow not found") };
      case (?workflow) { workflow };
    };
  };

  public shared ({ caller }) func createWorkflow(clientId : Text, workflow : Workflow) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create workflows");
    };
    // Verify client ownership
    ignore getClientInternal(clientId, caller);
    let workflows = getWorkflowsInternal(clientId, caller);
    if (workflows.find(func(w : Workflow) : Bool { w.id == workflow.id }) != null) {
      Runtime.trap("Workflow ID already exists for this client");
    };
    let newWorkflow : Workflow = {
      workflow with
      createdAt = Time.now();
      updatedAt = Time.now();
    };
    workflows.add(newWorkflow);
    saveWorkflowsInternal(clientId, workflows, caller);
  };

  public shared ({ caller }) func updateWorkflow(clientId : Text, workflowId : Text, updatedWorkflow : Workflow) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update workflows");
    };
    // Verify client ownership
    ignore getClientInternal(clientId, caller);
    let workflows = getWorkflowsInternal(clientId, caller);
    let workflowsArray = workflows.toArray();
    let index = workflowsArray.findIndex(func(w : Workflow) : Bool { w.id == workflowId });
    switch (index) {
      case (null) { Runtime.trap("Workflow not found") };
      case (?i) {
        let newWorkflow : Workflow = {
          updatedWorkflow with
          updatedAt = Time.now();
        };
        let newWorkflows = Array.tabulate(
          workflowsArray.size(),
          func(j : Nat) : Workflow {
            if (j == i) { newWorkflow } else { workflowsArray[j] };
          },
        );
        saveWorkflowsInternal(clientId, List.fromArray(newWorkflows), caller);
      };
    };
  };

  public shared ({ caller }) func deleteWorkflow(clientId : Text, workflowId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete workflows");
    };
    // Verify client ownership
    ignore getClientInternal(clientId, caller);
    let workflows = getWorkflowsInternal(clientId, caller);
    let filteredWorkflows = workflows.filter(func(w : Workflow) : Bool { w.id != workflowId });
    if (filteredWorkflows.size() == workflows.size()) {
      Runtime.trap("Workflow not found");
    };
    saveWorkflowsInternal(clientId, filteredWorkflows, caller);
  };

  // Workflow Runs CRUD operations
  public query ({ caller }) func getWorkflowRuns(workflowId : Text) : async [RunEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view workflow runs");
    };
    let runsList = getRunsInternal(workflowId, caller);
    let runsArray = runsList.toArray();
    runsArray.sort();
  };

  public shared ({ caller }) func createWorkflowRun(workflowId : Text, run : RunEntry) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create workflow runs");
    };
    let runsList = getRunsInternal(workflowId, caller);
    runsList.add(run);
    saveRunsInternal(workflowId, runsList, caller);
  };

  public shared ({ caller }) func updateWorkflowRun(workflowId : Text, runId : Text, updatedRun : RunEntry) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update workflow runs");
    };
    let runsList = getRunsInternal(workflowId, caller);
    let runsArray = runsList.toArray();
    let index = runsArray.findIndex(func(r : RunEntry) : Bool { r.id == runId });
    switch (index) {
      case (null) { Runtime.trap("Run not found") };
      case (?i) {
        let newRuns = Array.tabulate(
          runsArray.size(),
          func(j : Nat) : RunEntry {
            if (j == i) {
              { updatedRun with id = runId };
            } else { runsArray[j] };
          },
        );
        saveRunsInternal(workflowId, List.fromArray(newRuns), caller);
      };
    };
  };
};
