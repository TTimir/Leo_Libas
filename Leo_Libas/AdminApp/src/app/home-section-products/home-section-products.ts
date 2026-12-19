import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { ConfirmationService, MessageService } from 'primeng/api';
import { SystemService } from '../../services/SystemService';
import { confirmDialog } from '../app';
import { FormatDatePipe } from '../pipes/format-date.pipe';
import { ActiveStatus, DropdownOptionModel, ProductModel } from '../../shared/CommonModel';

@Component({
  selector: 'app-home-section-products',
  imports: [CommonModule, TableModule, FormsModule, ReactiveFormsModule, ButtonModule, DrawerModule, InputTextModule, SelectModule, FormatDatePipe],
  templateUrl: './home-section-products.html',
})
export class HomeSectionProducts {
  first: number = 0;
  public dataList: HomeSectionProductModel[] = [];
  public filteredData: HomeSectionProductModel[] = [];
  public sectionList: SectionOptionModel[] = [];
  public productList: ProductModel[] = [];
  public isLoadingData: boolean = false;
  public drawerVisible: boolean = false;
  public isEditMode: boolean = false;
  public sectionForm!: FormGroup;
  public isActiveOptions = [
    { label: 'Draft', value: ActiveStatus.Draft },
    { label: 'Active', value: ActiveStatus.IsActive },
  ];
   public defaultSectionFilter: SelectOption = {
    label: 'All Sections',
    value: null
  };
  public PageData: HomeSectionProductPageData = { selectedSection: null, selectedStatus: null };
  public sectionFilterOptions: SelectOption[] = [this.defaultSectionFilter];
  public statusFilterOptions: SelectOption[] = [
    { label: 'All Status', value: null },
    { label: 'Active', value: ActiveStatus.IsActive },
    { label: 'Draft', value: ActiveStatus.Draft }
  ];
  public sectionOptions: SelectOption[] = [];
  public categoryOptions: DropdownOptionModel[] = [];
  public productOptions: DropdownOptionModel[] = [];

  constructor(private service: SystemService, private cd: ChangeDetectorRef, private fb: FormBuilder, private messageService: MessageService, private confirmationService: ConfirmationService) { }

  ngOnInit() {
    this.initForm();
    this.bindData();
    this.bindSectionOptions();
    this.bindCategoryOptions();
    this.bindProductOptions();
  }

  initForm() {
    this.sectionForm = this.fb.group({
      ID: [0],
      Section_ID: [null, Validators.required],
      Category_ID: [null, Validators.required],
      Product_ID: [null, Validators.required],
      IsActive: [ActiveStatus.IsActive, Validators.required],
      DisplayOrder: [0]
    });
  }

  onFilterChange() {
    this.first = 0;
    this.applyFilters();
  }

  getIsActive(element: HomeSectionProductModel): number {
    return element.Is_Active ? ActiveStatus.IsActive : ActiveStatus.Draft;
  }

  applyFilters() {
    this.filteredData = this.dataList.filter(mapping => {
      const sectionMatch = this.PageData.selectedSection == null || this.PageData.selectedSection === 0 || mapping.Section_ID === this.PageData.selectedSection;
      const statusMatch = this.PageData.selectedStatus == null || this.getIsActive(mapping) === this.PageData.selectedStatus;
      return sectionMatch && statusMatch;
    });
  }

  bindData() {
    this.isLoadingData = true;
    this.service.Data.ExecuteApi<HomeSectionProductModel[]>('B1F210F0-7F56-42F2-83D1-F24B1FC16A26', { Admin_ID: this.service.Account.Admin_ID })
      .then((data) => {
        this.dataList = Array.isArray(data) ? data : [];
        this.applyFilters();
        this.isLoadingData = false;
        this.cd.detectChanges();
    }, () => {
      this.isLoadingData = false;
    });
  }

  bindSectionOptions() {
    this.service.Data.ExecuteApi<SectionOptionModel[]>('4AEF4865-2503-4A69-A8FE-0A791BC30D34', { Admin_ID: this.service.Account.Admin_ID })
      .then((data) => {
        this.sectionList = Array.isArray(data) ? data : [];
        this.sectionOptions = this.sectionList.map(section => ({
          label: section.SectionName || `Section ${section.Section_ID}`,
          value: section.Section_ID
        }));
        this.sectionFilterOptions = [this.defaultSectionFilter, ...this.sectionOptions];
        this.cd.detectChanges();
      }, () => {
        this.cd.detectChanges();
      });
  }

  bindCategoryOptions() {
    this.service.Data.GetCategoryList(this.service.Account.Admin_ID)
      .then((data) => {
        this.categoryOptions = (Array.isArray(data) ? data : []).map(category => ({
          ...category,
          Key: category.Category_Name,
          Value: category.Category_ID
        }));
        this.cd.detectChanges();
      });
  }

  bindProductOptions(): Promise<void> {
    return this.service.Data.GetProductList(this.service.Account.Admin_ID)
      .then((data) => {
        this.productList = Array.isArray(data) ? data : [];
        this.cd.detectChanges();
      });
  }

  onCategoryChange(categoryId: number | null) {
    if (categoryId == null) {
      this.productOptions = [];
      return;
    }
    this.productOptions = this.productList
      .filter(product => this.parseCategoryIds(product.Category_IDs).includes(Number(categoryId)))
      .map(product => this.mapProductOption(product));

    const currentProductId = this.sectionForm.get('Product_ID')?.value;
    if (currentProductId != null && !this.productOptions.some(option => option.Value === currentProductId)) {
      this.sectionForm.get('Product_ID')?.setValue(null);
    }

    this.cd.detectChanges();
  }

  private mapProductOption(product: ProductModel): DropdownOptionModel {
    return {
      ...product,
      Key: product.Product_Name,
      Value: product.Product_ID
    };
  }

  private parseCategoryIds(value?: string): number[] {
    return (value || '')
      .split(',')
      .map(id => Number(id.trim()))
      .filter(id => Number.isFinite(id) && id > 0);
  }

  openAddSectionForm() {
    this.initForm();
    this.isEditMode = false;
    this.resetDrawerState();
    this.drawerVisible = true;
  }

  async editSectionProduct(element: HomeSectionProductModel) {
    if (this.productList.length === 0) {
      await this.bindProductOptions();
    }
    this.isEditMode = true;
    const product = this.productList.find(item => item.Product_ID === element.Product_ID);
    const categoryIds = this.parseCategoryIds(element.Category_IDs);
    let categoryId = categoryIds[0] ?? null;
    if (categoryId == null && product) {
      categoryId = this.parseCategoryIds(product.Category_IDs)[0] ?? null;
    }

    this.sectionForm.patchValue({
      ID: element.ID ?? 0,
      Section_ID: element.Section_ID ?? null,
      Category_ID: categoryId,
      DisplayOrder: element.DisplayOrder ?? 0,
      IsActive: element.Is_Active === true ? ActiveStatus.IsActive : ActiveStatus.Draft
    });

    if (categoryId != null) {
      this.onCategoryChange(categoryId);
    } else {
      this.productOptions = [];
    }

    if (product) {
      const productOption = this.mapProductOption(product);
      if (!this.productOptions.some(option => option.Value === product.Product_ID)) {
        this.productOptions = [...this.productOptions, productOption];
      }
    }

    this.sectionForm.patchValue({ Product_ID: element.Product_ID ?? null });
    this.drawerVisible = true;
    this.cd.detectChanges();
  }

  onDrawerHide() {
    this.initForm();
    this.resetDrawerState();
  }

  private resetDrawerState() {
    this.productOptions = [];
    this.isEditMode = false;
  }

  saveSectionData() {
    if (this.sectionForm.invalid) {
      this.sectionForm.markAllAsTouched();
      return;
    }

    const value = this.sectionForm.value;
    const obj = {
      Admin_ID: this.service.Account.Admin_ID,
      ID: value.ID ?? 0,
      Section_ID: value.Section_ID,
      Product_ID: value.Product_ID,
      IsActive: Number(value.IsActive ?? ActiveStatus.IsActive) === ActiveStatus.IsActive,
      DisplayOrder: value.DisplayOrder ?? 0
    };

    this.service.Data.ExecuteApi<any>('05DC3A1D-6DFF-4343-9B2F-93B009AABD3C', obj)
    .then((res) => {
      if(res > 0){
        this.drawerVisible = false;
        this.bindData();
        const successMessage = this.isEditMode ? 'Section updated successfully' : 'Section saved successfully';
        this.messageService.add({ severity: 'success', summary: 'Success', detail: successMessage });
      }else if(res === -2){
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'This product is already saved to the selected section' });
      }else{
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save section' });
      }
      this.cd.detectChanges();
      }, () => {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save mapping' });
      this.cd.detectChanges();
    });
  }

  deleteSectionConfirm(element: HomeSectionProductModel){
    confirmDialog(this.confirmationService, {
      message: `Are you sure you want to delete this section?`,
      accept: () => {
        this.deleteSection(element)
      }
    });
  }

  private deleteSection(element: HomeSectionProductModel){
    this.service.Data.ExecuteApi<any>('40A57A0B-5497-4552-8B64-7BB3239894DE', {ID : element.ID, Admin_ID : this.service.Account.Admin_ID})
      .then((res) => {
        if(res > 0){
          this.bindData();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Section deleted successfully' });
        }else{
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete Section' });
        }
        this.cd.detectChanges();
        }, () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete Section' });
        this.cd.detectChanges();
      });
  }
}

export interface HomeSectionProductPageData {
  selectedSection?: number | null;
  selectedStatus?: number | null;
}

export interface SelectOption {
  label: string;
  value: number | null;
}

export interface SectionOptionModel {
  Section_ID: number;
  SectionName?: string;
  SectionKey?: string;
  DisplayOrder?: number;
  IsDraft?: boolean;
}

export class HomeSectionProductModel {
  ID?: number;
  Section_ID?: number;
  Product_ID?: number;
  DisplayOrder?: number;
  Admin_ID?: number;
  SectionName?: string;
  Product_Name?: string;
  Product_Code?: number;
  Category_Names?: string;
  Category_IDs?: string;
  Is_Active?: boolean;
  CreatedAt?: Date;
  UpdatedAt?: Date;
}
