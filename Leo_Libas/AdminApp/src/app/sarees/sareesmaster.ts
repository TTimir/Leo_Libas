import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FileUpload, FileUploadModule, FileSelectEvent } from 'primeng/fileupload';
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
  imports: [CommonModule, TableModule, DialogModule, FormsModule, ReactiveFormsModule, ButtonModule, InputTextModule, MultiSelectModule, SelectModule, StepsModule, FormatDatePipe, FileUploadModule],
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
  public PageData: PageData = { selectedStatus: null, selectedCategories: [] };
  public currentStep: number = 0;
  public steps: MenuItem[] = [ ];
  public maxProductDetails = 5;
  public maxImages = 10;
  public maxImageSizeBytes = 5 * 1024 * 1024;
  public isReadingImages = false;
  public isSaving = false;
  public allowedImageExtensions = '.png,.jpg,.jpeg';
  @ViewChild('imageUpload') imageUpload?: FileUpload;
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
  public readonly productImageBaseUrl = '/uploads/products/';
  private basicControls = ['ProductName', 'Product_Code', 'Short_Description', 'Description', 'Price', 'Category_IDs', 'Status'];

  constructor(private service: SystemService, private cd: ChangeDetectorRef, private fb: FormBuilder, private messageService: MessageService, private confirmationService: ConfirmationService) { }

  ngOnInit() {
    this.initForm();
    this.bindCategoryOptions();
    this.bindData();
    this.steps = [
      { label: 'Basic Details' },
      { label: 'Specifications' },
      { label: 'Images' }
    ];
    this.loadAppSettings();
  }

  private loadAppSettings() {
    this.service.Data.ExecuteApi<string>('GetAppSetting', { Key: 'AllowedImageExtensions' }).then((data) => {
      const extensions = data;
      if (extensions && extensions.length > 0) {
        this.allowedImageExtensions = extensions;
        this.cd.detectChanges();
      }
    });
    this.service.Data.ExecuteApi<number>('GetAppSetting', { Key: 'MaxImageSize' }).then((data) => {
      const size = Number(data);
      if (size > 0) {
        this.maxImageSizeBytes = size;
      }
    });
    this.service.Data.ExecuteApi<number>('GetAppSetting', { Key: 'MaxProductImages' }).then((data) => {
      const count = parseInt(String(data));
      if (count > 0) {
        this.maxImages = count;
      }
    });
    this.service.Data.ExecuteApi<number>('GetAppSetting', { Key: 'MaxProductDetails' }).then((data) => {
      const count = parseInt(String(data));
      if (count > 0) {
        this.maxProductDetails = count;
      }
    });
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
      ]),
      ImageForm: this.fb.array([])
    });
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
        this.applyCategoryNames();
        this.onFilterChange();
        this.cd.detectChanges();
      }, () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load categories' });
        this.cd.detectChanges();
      });
  }

  bindData() {
    this.isLoadingData = true;
    this.service.Data.ExecuteApi<SareesModel[]>('DD2F8E39-D034-4755-A34A-5D825DE80FC3', { Admin_ID: this.service.Account.Admin_ID })
      .then((data) => {
        this.sareesListAll = Array.isArray(data) ? data : [];
        this.applyCategoryNames();
        this.onFilterChange();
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
    this.ImageForm.clear();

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
      (Array.isArray(details) ? details : [])
      .forEach((d: ProductDetailModel) => 
        {
          this.addProductDetail(d.Key, d.Value)
        });
    } catch {
      this.addProductDetail();
    }
    try {
      const images = JSON.parse(element.Images || '[]');
      (Array.isArray(images) ? images : [])
      .forEach((img: any) => {
        if (typeof img === 'string') {
          this.addProductImage(img, '', 0, img);
        } else if (img?.URL || img?.Base64) {
          this.addProductImage(img.URL || '', img.Base64 || '', img.FileSize || 0, img.FileName || img.URL || '');
        }
      });
    } catch {
      // ignore invalid images JSON
    }
    this.dialogVisible = true;
  }

  saveSareeData() {
    if (this.isSaving) return;
    this.sareeForm.markAllAsTouched();
    if (this.sareeForm.invalid) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Please fill all required fields' });
      return;
    }
    this.isSaving = true;
    const productDetails = (this.ProductDetails.value as ProductDetailModel[])
      .filter(d => (d.Key || '').trim() || (d.Value || '').trim());

    const obj = {
      Admin_ID: this.service.Account.Admin_ID,
      Product_ID: this.sareeForm.get('Product_ID')?.value,
      ProductName: this.sareeForm.get('ProductName')?.value,
      Product_Code: this.sareeForm.get('Product_Code')?.value,
      Short_Description: this.sareeForm.get('Short_Description')?.value,
      Description: this.sareeForm.get('Description')?.value,
      Price: Number(this.sareeForm.get('Price')?.value) || 0,
      Category_IDs: Array.isArray(this.sareeForm.get('Category_IDs')?.value) ? this.sareeForm.get('Category_IDs')?.value.map(Number) : [],
      DisplayPrice: this.sareeForm.get('DisplayPrice')?.value,
      Status: this.sareeForm.get('Status')?.value,
      ProductDetails: JSON.stringify(productDetails) ?? '',
      Images: (this.ImageForm.value as SareeImageModel[])
        .filter(img => (img.URL || '').length > 0 || (img.Base64 || '').length > 0)
        .map(img => ({
          FileName: img.Base64 ? (img.FileName || '') : (img.URL || img.FileName || ''),
          Base64: img.Base64 || '',
          FileSize: img.FileSize || 0
        }))
    };

    this.service.Data.ExecuteApi<any>('71AF74FB-2E4B-4F9C-936D-2CF49FE6ECA4', obj)
    .then((res) => {
      this.isSaving = false;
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
      this.isSaving = false;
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

  onFilterChange() {
    this.first = 0;
    const selectedCategories = this.PageData.selectedCategories || [];
    this.sareesList = this.sareesListAll.filter(s => {
      const statusMatch = this.PageData.selectedStatus == null || s.Status === this.PageData.selectedStatus;
      const categoryMatch = selectedCategories.length === 0 || this.parseCategoryIds(s.Category_IDs).some(id => selectedCategories.includes(id));
      return statusMatch && categoryMatch;
    });
  }

  private parseCategoryIds(value?: string): number[] {
    return (value || '')
      .split(',')
      .map(id => Number(id.trim()))
      .filter(id => Number.isFinite(id) && id > 0);
  }

  private applyCategoryNames() {
    if (this.categoryList.length === 0 || this.sareesListAll.length === 0) return;
    const categoryNameById = new Map(this.categoryList.map(category => [category.Category_ID, category.Category_Name || `Category ${category.Category_ID}`]));
    this.sareesListAll.forEach(saree => {
      const categoryIds = this.parseCategoryIds(saree.Category_IDs);
      if (categoryIds.length === 0) return;
      const names = categoryIds.map(id => categoryNameById.get(id)).filter((name): name is string => !!name);
      if (names.length > 0) {
        saree.Category_Names = names.join(', ');
      }
    });
  }

  get ProductDetails(): FormArray {
    return this.sareeForm.get('ProductDetails') as FormArray;
  }

  get ImageForm(): FormArray {
    return this.sareeForm.get('ImageForm') as FormArray;
  }

  addProductImage(url: string = '', base64: string = '', fileSize: number = 0, fileName: string = '') {
    if (this.ImageForm.length >= this.maxImages) return;
    this.ImageForm.push(
      this.fb.group({
        URL: [url],
        Base64: [base64],
        FileSize: [fileSize],
        FileName: [fileName]
      })
    );
    this.cd.detectChanges();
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

  async onPreviewImage(event: FileSelectEvent) {
    if (this.isSaving) return;
    const files = event.currentFiles ? Array.from(event.currentFiles as File[]) : [];
    this.clearPreviewImage();
    const maxFileSize = this.maxImageSizeBytes;
    const remainingImages = Math.max(0, this.maxImages - this.ImageForm.length);

    if (files.length === 0) {
      return;
    }

    if (remainingImages === 0) {
      this.messageService.add({ severity: 'warn', summary: 'Warning', detail: `Maximum ${this.maxImages} images allowed` });
      this.cd.detectChanges();
      return;
    }

    const filesToProcess = files.slice(0, remainingImages);
    if (files.length > filesToProcess.length) {
      this.messageService.add({ severity: 'warn', summary: 'Warning', detail: `Only ${filesToProcess.length} more image(s) can be added. Maximum ${this.maxImages} images allowed.` });
    }

    let hasError = false;
    for (const file of filesToProcess) {
      const extension = file.name.includes('.') ? file.name.substring(file.name.lastIndexOf('.')).toLowerCase() : '';
      const isAllowedImage = this.allowedImageExtensions.includes(extension);
      if (!isAllowedImage) {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: `${file.name} is not supported. Upload PNG, JPG, or JPEG only.` });
        hasError = true;
        break;
      }
      if (file.size > maxFileSize) {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: `${file.name} exceeds the ${Math.round(maxFileSize / (1024 * 1024))}MB limit` });
        hasError = true;
        break;
      }
    }

    if (hasError) {
      this.cd.detectChanges();
      return;
    }

    for (const file of filesToProcess) {
      if (this.ImageForm.length >= this.maxImages) break;

      this.isReadingImages = true;
      try {
        const allowedExtensions = this.allowedImageExtensions.split(',').map(ext => ext.trim());
        const result = await this.service.Data.ReadUploadFile(file, allowedExtensions);
        if (result?.base64) {
          this.addProductImage('', result.base64, result.fileSize, file.name);
          this.messageService.add({ severity: 'success', summary: 'Success', detail: `${file.name} uploaded successfully` });
        } else {
          const errorMsg = `Failed to upload ${file.name}. Check the browser console for details. File size: ${file.size} bytes, Type: ${file.type}`;
          console.error(errorMsg, file);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: errorMsg });
          break;
        }
      } catch (error: any) {
        const errorMsg = `Failed to upload ${file.name}: ${error?.message || error}`;
        console.error(errorMsg, error, file);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: errorMsg });
        break;
      } finally {
        this.isReadingImages = false;
      }
    }

    this.cd.detectChanges();
  }

  private clearPreviewImage() {
    const msgs = this.imageUpload?.msgs;
    this.imageUpload?.clear();
    if (msgs?.length && this.imageUpload) {
      this.imageUpload.msgs = msgs; // Keep error message shows
    }
  }

  clearImageUpload() {
    this.imageUpload?.clear();
    this.ImageForm.clear();
    this.cd.detectChanges();
  }

  moveProductImage(index: number, direction: -1 | 1) {
    if (this.isSaving) return;
    const target = index + direction;
    if (target < 0 || target >= this.ImageForm.length) return;
    const current = this.ImageForm.at(index);
    const other = this.ImageForm.at(target);
    this.ImageForm.setControl(index, other);
    this.ImageForm.setControl(target, current);
    this.cd.detectChanges();
  }

  removeProductImage(index: number) {
    if (this.isSaving) return;
    this.ImageForm.removeAt(index);
    this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Image removed successfully' });
    this.cd.detectChanges();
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
    this.cd.detectChanges();
  }

  prevStep() {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
    this.cd.detectChanges();
  }

  getImageSrc(image: SareeImageModel): string {
    if (image?.Base64) {
      return image.Base64;
    }
    const url = image?.URL || '';
    if (!url) {
      return url;
    }
    return this.productImageBaseUrl + url;
  }

  truncateText(value?: string, maxLength: number = 20): string {
    if (!value) return '';
    return value.length > maxLength ? value.substring(0, maxLength) + '...' : value;
  }

  resetSareeForm() {
    this.currentStep = 0;
    this.isReadingImages = false;
    this.isSaving = false;
    this.imageUpload?.clear();
    this.initForm();
    this.isLoadingData = false;
    this.isEditMode = false;
    this.dialogVisible = false;
  }
}

export interface PageData {
  selectedStatus?: number | null;
  selectedCategories?: number[] | null;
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
  Images?: string;
}

export class SareeImageModel {
  URL?: string;
  Base64?: string;
  FileSize?: number;
  FileName?: string;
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

