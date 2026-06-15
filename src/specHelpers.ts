import { ChildProjection, EntityBatchMapperSpec } from "./types.js";

export function defineEntitySpec<TEntity>(spec: EntityBatchMapperSpec<TEntity>): EntityBatchMapperSpec<TEntity> {
  return spec;
}

export function childOf<TEntity, TKey extends Extract<keyof TEntity, string>>(
  propertyName: TKey,
  child: Omit<ChildProjection<TEntity>, "propertyName">,
): ChildProjection<TEntity> {
  return {
    propertyName,
    ...child,
  };
}
