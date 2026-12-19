import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { SystemService } from '../../services/SystemService';
import { confirmDialog } from '../app';
import { FormatDatePipe } from '../pipes/format-date.pipe';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ActiveStatus } from '../../shared/CommonModel';

@Component({
  selector: 'app-categories',
  imports: [CommonModule, TableModule, DrawerModule, FormsModule, ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, FormatDatePipe],
  templateUrl: './categories.html',
})
export class Categories {
  first: number = 0;
  public categoryListAll: CategoryModel[] = [];
  public categoryList: CategoryModel[] = [];
  public isLoadingData: boolean = false;
  public drawerVisible: boolean = false;
  public isEditMode: boolean = false;
  public categoryForm!: FormGroup;
  public PageData: CategoryPageData = { selectedStatus: null };
  public statusOptions = [
    { label: 'Draft', value: ActiveStatus.Draft },
    { label: 'Is Active', value: ActiveStatus.IsActive }
  ];
  public statusFilterOptions = [
    { label: 'All Status', value: null },
    { label: 'Draft', value: ActiveStatus.Draft },
    { label: 'Is Active', value: ActiveStatus.IsActive }
  ];

  constructor(private service: SystemService, private cd: ChangeDetectorRef, private fb: FormBuilder, private messageService: MessageService, private confirmationService: ConfirmationService) { }

  ngOnInit() {
    this.initForm();
    this.bindData();
  }

  initForm() {
    this.categoryForm = this.fb.group({
      Category_ID: [0],
      ParentCategory_ID: [null],
      Category_Name: ['', Validators.required],
      Description: [''],
      DisplayOrder: [0],
      Status: [ActiveStatus.IsActive, Validators.required]
    });
    this.categoryForm.get('Status')?.disable();
  }

  onStatusFilterChange() {
    this.first = 0;
    this.categoryList = this.PageData.selectedStatus == null ? this.categoryListAll : this.categoryListAll.filter(c => (c.IsDraft ? ActiveStatus.Draft : ActiveStatus.IsActive) === this.PageData.selectedStatus);
  }

  get parentCategoryOptions() {
    return this.categoryList
      .filter(c => c.Category_ID !== this.categoryForm?.value.Category_ID)
      .map(c => ({ label: c.Category_Name, value: c.Category_ID }));
  }

  getParentCategoryName(id: number | null | undefined): string {
    if (!id) return "-";
    const parent = this.categoryList.find(c => c.Category_ID === id);
    return parent?.Category_Name ?? '-';
  }

  bindData() {
    this.isLoadingData = true;
    this.service.Data.GetCategoryList(this.service.Account.Admin_ID)
      .then((data) => {
        this.categoryListAll = Array.isArray(data) ? data : [];
        this.onStatusFilterChange();
        this.isLoadingData = false;
        this.cd.detectChanges();
    }, () => {
      this.isLoadingData = false;
    });
  }

  openAddCategory() {
    this.initForm();
    this.isEditMode = false;
    this.drawerVisible = true;
  }

  editCategoryData(element: CategoryModel) {
    this.isEditMode = true;
    this.categoryForm.patchValue({
      Category_ID: element.Category_ID,
      ParentCategory_ID: element.ParentCategory_ID || null,
      Category_Name: element.Category_Name,
      Description: element.Description,
      DisplayOrder: element.DisplayOrder,
      Status: element.IsDraft ? ActiveStatus.Draft : ActiveStatus.IsActive
    });
    this.drawerVisible = true;
  }

  saveCategoryData() {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const isActive = this.categoryForm.value.Status === ActiveStatus.IsActive;
    let obj: any = {
      Admin_ID: this.service.Account.Admin_ID,
      Category_ID: this.categoryForm.value.Category_ID,
      ParentCategory_ID: this.categoryForm.value.ParentCategory_ID ?? 0,
      Category_Name: this.categoryForm.value.Category_Name,
      Description: this.categoryForm.value.Description,
      DisplayOrder: this.categoryForm.value.DisplayOrder ?? 0,
      IsActive: isActive,
      IsDraft: !isActive
    }
    this.service.Data.ExecuteApi<any>('0B64C1AB-641A-4696-B76B-11D931BBE003', obj)
    .then((res) => {
      if(res > 0){
        this.drawerVisible = false;
        this.bindData();
        const successMessage = this.isEditMode ? 'Category updated successfully' : 'Category saved successfully';
        this.messageService.add({ severity: 'success', summary: 'Success', detail: successMessage });
      }else if(res === -2){
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Category Name already exists' });
      }else if(res === -3){
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Display Order already exists' });
      }else{
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update category' });
      }
      this.cd.detectChanges();
      }, () => {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update category' });
      this.cd.detectChanges();
    });
  }

  deleteCategory(element: CategoryModel){
    confirmDialog(this.confirmationService, {
      message: `Are you sure you want to delete "${element.Category_Name}"?`,
      accept: () => this.deleteCategoryRecord(element)
    });
  }

  private deleteCategoryRecord(element: CategoryModel){
    this.service.Data.ExecuteApi<any>('1F0055B6-AE11-4C0E-B752-FAA9B5CDCC6E', {Category_ID : element.Category_ID, Admin_ID : this.service.Account.Admin_ID})
      .then((res) => {
        if(res > 0){
          this.bindData();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Category deleted successfully' });
        }else{
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete category' });
        }
        this.cd.detectChanges();
        }, () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete category' });
        this.cd.detectChanges();
      });
  }

  resetCategoryForm() {
    this.initForm();
    this.isLoadingData = false;
    this.isEditMode = false;
    this.drawerVisible = false;
  }
}

export interface CategoryPageData {
  selectedStatus?: number | null;
}

export class CategoryModel {
  Category_ID!: number;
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
