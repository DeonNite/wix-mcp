import { config } from "../config.js";
import { JsonStore } from "./json-store.js";

const store = new JsonStore(config.wixInstanceStoreFile, {
  instances: [],
});

function sortNewestFirst(a, b) {
  return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
}

export async function listInstances() {
  const state = await store.read();
  return [...state.instances].sort(sortNewestFirst);
}

export async function upsertInstance(input) {
  const now = new Date().toISOString();

  const nextState = await store.update((state) => {
    const instances = [...state.instances];
    const index = instances.findIndex((item) => item.instanceId === input.instanceId);
    const existing = index >= 0 ? instances[index] : null;

    const nextInstance = {
      instanceId: input.instanceId,
      label: input.label ?? existing?.label ?? "Unnamed Wix site",
      siteId: input.siteId ?? existing?.siteId ?? "",
      source: input.source ?? existing?.source ?? "manual",
      connected: input.connected ?? existing?.connected ?? false,
      lastVerifiedAt: input.lastVerifiedAt ?? existing?.lastVerifiedAt ?? null,
      lastError: input.lastError ?? existing?.lastError ?? null,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    if (index >= 0) {
      instances[index] = nextInstance;
    } else {
      instances.push(nextInstance);
    }

    return {
      ...state,
      instances,
    };
  });

  return nextState.instances.find((instance) => instance.instanceId === input.instanceId) ?? null;
}

