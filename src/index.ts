import DataLoader from "dataloader";
import { v1 } from "@authzed/authzed-node";

function hasPermission(item: v1.CheckBulkPermissionsResponseItem): boolean {
  return item.permissionship === v1.CheckPermissionResponse_Permissionship.HAS_PERMISSION;
}

type ClientType = ReturnType<typeof v1.NewClient>["promises"];

export type PermissionKey = {
  resourceType: string;
  resourceId: string;
  permission: string;
  subjectType: string;
  subjectId: string;
};

export class PermissionDataSource {
  private client: ClientType;

  constructor(client: ClientType) {
    this.client = client;
  }

  private batchPermissions = new DataLoader<PermissionKey, boolean>(
    async (keys) => {
      const items = keys.map(
        ({ resourceType, resourceId, permission, subjectType, subjectId }) =>
          v1.CheckBulkPermissionsRequestItem.create({
            resource: v1.ObjectReference.create({
              objectType: resourceType,
              objectId: resourceId,
            }),
            permission,
            subject: v1.SubjectReference.create({
              object: v1.ObjectReference.create({
                objectType: subjectType,
                objectId: subjectId,
              }),
            }),
          })
      );

      const request = v1.CheckBulkPermissionsRequest.create({ items });
      const response = await this.client.checkBulkPermissions(request);

      return response.pairs.map((pair) => {
        switch (pair.response.oneofKind) {
          case "item":
            return hasPermission(pair.response.item);
          case "error":
            return false;
          default:
            return false;
        }
      });
    },
    { cache: false }
  );

  async checkPermission(key: PermissionKey): Promise<boolean> {
    return this.batchPermissions.load(key);
  }
}
