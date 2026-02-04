import { AccessControl } from "accesscontrol";

const grantList = {
  admin: {
    product: {
      "create:any": ["*"],
      "read:any": ["*"],
      "update:any": ["*"],
      "delete:any": ["*"],
    },
    project: {
      "create:any": ["*"],
      "read:any": ["*"],
      "update:any": ["*"],
      "delete:any": ["*"],
    },
  },
  manager: {
    product: {
      "create:any": ["*"],
      "read:any": ["*"],
      "update:any": ["*"],
    },
    project: {
      "create:any": ["*"],
      "read:any": ["*"],
      "update:any": ["*"],
      "delete:own": ["*"],
    },
  },
  intern: {
    product: {
      "read:any": ["*", "!quantity"],
    },
    project: {
      "read:own": ["*"],
      "update:own": ["*"],
    },
  },
};

export const ac = new AccessControl(grantList);
