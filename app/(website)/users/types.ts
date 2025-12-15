// app/(website)/users/types.ts

export type Role = {
  id: string;
  name: string;
  permissions?: string[];
};

export type Pharmacy = {
  id: number;
  custCode: string;
  name: string;
  shortName: string;
  creditAmount: number;
  province: string;
  amphur: string;
  tel: string;
};

export type User = {
  id: string;
  lineUserId: string;
  fullName: string;
  pharmacy?: string | null;
  pharmacyId?: string | null;
  phoneNumber: string;
  email: string;
  tier: string;
  registerCode: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  roles?: string[];
};

export type Suggestion = {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  registerCode: string;
};
