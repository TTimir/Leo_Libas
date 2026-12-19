import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { StepsModule } from 'primeng/steps';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { SystemService } from '../../services/SystemService';
import { confirmDialog } from '../app';
import { FormatDatePipe } from '../pipes/format-date.pipe';
import { ActiveStatus } from '../../shared/CommonModel';

@Component({
  selector: 'app-sareesmaster',
  imports: [CommonModule, TableModule, DialogModule, FormsModule, ReactiveFormsModule, ButtonModule, InputTextModule, MultiSelectModule, SelectModule, StepsModule, FormatDatePipe],
  templateUrl: './sareesmaster.html',
})
export class Sareesmaster {
  first: number = 0;
  public sareesListAll: SareesModel[] = [];
  public sareesList: SareesModel[] = [];
  public categoryList: CategoryOptionModel[] = [];
  public categoryOptions: { label: string; value: number }[] = [];
  public isLoadingData: boolean = false;
  public dialogVisible: boolean = false;
  public isEditMode: boolean = false;
  public sareeForm!: FormGroup;
  public PageData: PageData = { selectedStatus: null };
  public currentStep: number = 0;
  public steps: MenuItem[] = [ ];
  public maxProductDetails = 5;
  public statusOptions = [
    { label: 'Draft', value: ActiveStatus.Draft },
    { label: 'Is Active', value: ActiveStatus.IsActive }
  ];
  public statusFilterOptions = [
    { label: 'All Status', value: null },
    { label: 'Draft', value: ActiveStatus.Draft },
    { label: 'Is Active', value: ActiveStatus.IsActive }
  ];
  public readonly ActiveStatus = ActiveStatus;
  private basicControls = ['ProductName', 'Product_Code', 'Short_Description', 'Description', 'Price', 'Category_IDs', 'Status'];

  constructor(private service: SystemService, private cd: ChangeDetectorRef, private fb: FormBuilder, private messageService: MessageService, private confirmationService: ConfirmationService) { }

  ngOnInit() {
    this.initForm();
    this.bindCategoryOptions();
    this.bindData();
    this.steps = [
      { label: 'Basic Details' },
      { label: 'Specifications' }
    ];
  }

  initForm() {
    this.sareeForm = this.fb.group({
      Product_ID: [0],
      ProductName: ['', Validators.required],
      Product_Code: ['', Validators.required],
      Short_Description: ['', Validators.required],
      Description: ['', Validators.required],
      Price: [null, Validators.required],
      Category_IDs: [[], Validators.required],
      DisplayPrice: [''],
      Status: [ActiveStatus.IsActive, Validators.required],
      ProductDetails: this.fb.array([
        this.fb.group({
          Key: [''],
          Value: ['']
        })
      ])
    });
  }

  onStatusFilterChange() {
    this.first = 0;
    this.sareesList = this.PageData.selectedStatus == null ? this.sareesListAll : this.sareesListAll.filter(s => s.Status === this.PageData.selectedStatus);
  }

  get ProductDetails(): FormArray {
    return this.sareeForm.get('ProductDetails') as FormArray;
  }

  addProductDetail(key: string = '', value: string = '') {
    if (this.ProductDetails.length >= this.maxProductDetails) return;
    this.ProductDetails.push(
      this.fb.group({
        Key: [key],
        Value: [value]
      })
    );
  }

  removeProductDetail(index: number) {
    this.ProductDetails.removeAt(index);
  }

  nextStep() {
    if (this.currentStep === 0) {
      const invalid = this.basicControls.filter(name => this.sareeForm.get(name)?.invalid);
      invalid.forEach(name => this.sareeForm.get(name)?.markAsTouched());
      if (invalid.length) return;
    } else if (this.currentStep === 1) {
      if (this.ProductDetails.length === 0) {
        this.addProductDetail();
      }
    }
    if (this.currentStep < this.steps.length - 1) {
      this.currentStep++;
    }
  }

  prevStep() {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }

  truncateText(value?: string, maxLength: number = 20): string {
    if (!value) return '';
    return value.length > maxLength ? value.substring(0, maxLength) + '...' : value;
  }

  bindCategoryOptions() {
    this.service.Data.GetCategoryList(this.service.Account.Admin_ID)
      .then((data) => {
        this.categoryList = Array.isArray(data) ? data : [];
        this.categoryOptions = this.categoryList
          .filter(category => !category.IsDraft)
          .map(category => ({
            label: category.Category_Name || `Category ${category.Category_ID}`,
            value: category.Category_ID
          }));
        this.cd.detectChanges();
      }, () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load categories' });
        this.cd.detectChanges();
      });
  }

  bindData() {
    this.isLoadingData = true;
    console.log(this.service.Account.Admin_ID);
    this.service.Data.ExecuteApi<SareesModel[]>('DD2F8E39-D034-4755-A34A-5D825DE80FC3', { Admin_ID: this.service.Account.Admin_ID })
      .then((data) => {
        this.sareesListAll = Array.isArray(data) ? data : [];
        this.onStatusFilterChange();
        this.isLoadingData = false;
        this.cd.detectChanges();
    }, () => {
      this.isLoadingData = false;
    });
  }

  openAddSaree() {
    this.resetSareeForm();
    this.dialogVisible = true;
  }

  editSareeData(element: SareesModel) {
    this.isEditMode = true;
    this.currentStep = 0;
    this.ProductDetails.clear();

    const categoryIds: number[] = [];
    (element.Category_IDs || '').split(',').forEach(id => {
      if (id.trim()) {
        categoryIds.push(+id);
      }
    });

    this.sareeForm.patchValue({
      Product_ID: element.Product_ID,
      ProductName: element.Product_Name,
      Product_Code: element.Product_Code,
      Short_Description: element.Short_Description,
      Description: element.Description,
      Price: element.Price,
      Category_IDs: categoryIds,
      DisplayPrice: element.DisplayPrice,
      Status: element.Status
    });
    try {
      const details = JSON.parse(element.ProductDetails || '[]');
      (Array.isArray(details) ? details : []).forEach((d: ProductDetailModel) => 
        {
          this.addProductDetail(d.Key, d.Value)
        });
    } catch {
      this.addProductDetail();
    }
    this.dialogVisible = true;
  }

  saveSareeData() {
    this.sareeForm.markAllAsTouched();
    if (this.sareeForm.invalid) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Please fill all required fields' });
      return;
    }
    const productDetails = (this.ProductDetails.value as ProductDetailModel[])
      .filter(d => (d.Key || '').trim() || (d.Value || '').trim());

    const obj = {
      Admin_ID: this.service.Account.Admin_ID,
      Product_ID: this.sareeForm.get('Product_ID')?.value,
      ProductName: this.sareeForm.get('ProductName')?.value,
      Product_Code: this.sareeForm.get('Product_Code')?.value,
      Short_Description: this.sareeForm.get('Short_Description')?.value,
      Description: this.sareeForm.get('Description')?.value,
      Price: this.sareeForm.get('Price')?.value,
      Category_IDs: Array.isArray(this.sareeForm.get('Category_IDs')?.value) ? this.sareeForm.get('Category_IDs')?.value.map(Number) : [],
      DisplayPrice: this.sareeForm.get('DisplayPrice')?.value,
      Status: this.sareeForm.get('Status')?.value,
      ProductDetails: JSON.stringify(productDetails) ?? ''
    };

    this.service.Data.ExecuteApi<any>('71AF74FB-2E4B-4F9C-936D-2CF49FE6ECA4', obj)
    .then((res) => {
      if(res > 0){
        this.dialogVisible = false;
        this.bindData();
        const successMessage = this.isEditMode ? 'Saree updated successfully' : 'Saree saved successfully';
        this.messageService.add({ severity: 'success', summary: 'Success', detail: successMessage });
      } else if (res === -2) {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Product Name already exists' });
      } else if (res === -3) {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Please select at least one valid category' });
      } else {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save details' });
      }
      this.cd.detectChanges();
    }, () => {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save details' });
      this.cd.detectChanges();
    });
  }

  deleteSaree(element: SareesModel){
    confirmDialog(this.confirmationService, {
      message: `Are you sure you want to delete "${element.Product_Name}"?`,
      accept: () => this.deleteSareeRecord(element)
    });
  }

  private deleteSareeRecord(element: SareesModel){
    this.service.Data.ExecuteApi<any>('2F6B663D-0379-474B-A49C-59CFDE18D4FD', {Product_ID : element.Product_ID, Admin_ID : this.service.Account.Admin_ID})
      .then((res) => {
        if(res > 0){
          this.bindData();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Saree deleted successfully' });
        }else{
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete saree' });
        }
      }, () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete saree' });
      });
  }

  resetSareeForm() {
    this.currentStep = 0;
    this.initForm();
    this.isLoadingData = false;
    this.isEditMode = false;
    this.dialogVisible = false;
  }
}

export interface PageData {
  selectedStatus?: number | null;
}

export class SareesModel {
  Product_ID?: number;
  Product_Name?: string;
  Product_Code?: string;
  Price?: number;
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

export class ProductDetailModel {
  Key?: string;
  Value?: string;
}

export interface CategoryOptionModel {
  Category_ID: number;
  Category_Name?: string;
  IsDraft?: boolean;
}

