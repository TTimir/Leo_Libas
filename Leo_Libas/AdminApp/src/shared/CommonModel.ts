import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CommonModel {
  constructor() {

  }

}

export class AccountDetail{
  Admin_ID!: number;
  UserName?: string;
  EmailID?: string;
  IsActive?: boolean;
  CreatedDate?: Date;
}

export class DropdownOptionModel {
  Key?: any;
  Value?: any;
  ColumnId?: any;
  Category_IDs?: string;
  Category_Names?: string;
  [key: string]: any;
}

export interface CategoryModel {
  Category_ID: number;
  ParentCategory_ID?: number;
  Admin_ID?: number;
  Category_Name?: string;
  Description?: string;
  DisplayOrder?: number;
  IsActive?: boolean;
  IsDraft?: boolean;
  CreatedAt?: Date;
  UpdatedAt?: Date;
}

export interface ProductModel {
  Product_ID: number;
  Product_Name?: string;
  Product_Code?: string;
  Price?: number;
  Slug_Name?: string;
  Short_Description?: string;
  Description?: string;
  DisplayPrice?: string;
  Status?: number;
  CreatedAt?: Date;
  UpdatedAt?: Date;
  ProductDetails?: string;
  Category_IDs?: string;
  Category_Names?: string;
}

export enum ActiveStatus {
  Draft = 0,
  IsActive = 1
}

export enum UploadType {
  Image_1 = 1,
  Document_2 = 2,
  Excel_3 = 3,
  Csv_4 = 4
}

export enum InvalidErrorCode {
  NoFileUploaded = -1,
  FileSizeExceeded = -1101,
  InvalidFileExtension = -1102
}
