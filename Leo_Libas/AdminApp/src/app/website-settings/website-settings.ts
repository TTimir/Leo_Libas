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
  selector: 'app-website-settings',
  imports: [CommonModule, TableModule, DrawerModule, FormsModule, ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, FormatDatePipe],
  templateUrl: './website-settings.html',
})
export class WebsiteSettings {
  first: number = 0;
  public settingList: WebsiteSettingModel[] = [];
  public filteredSettings: WebsiteSettingModel[] = [];
  public isLoadingData: boolean = false;
  public drawerVisible: boolean = false;
  public isEditMode: boolean = false;
  public settingForm!: FormGroup;
  public PageData: WebsiteSettingPageData = { selectedStatus: null };
  public statusOptions = [
    { label: 'Inactive', value: ActiveStatus.Draft },
    { label: 'Active', value: ActiveStatus.IsActive }
  ];
  public statusFilterOptions = [
    { label: 'All Status', value: null },
    { label: 'Inactive', value: ActiveStatus.Draft },
    { label: 'Active', value: ActiveStatus.IsActive }
  ];
  public readonly logoImageBaseUrl = '/uploads/products/';
  public allowedLogoExtensions = '.png,.jpg,.jpeg';
  public maxLogoSizeBytes = 5 * 1024 * 1024;
  public isReadingLogo: boolean = false;
  public isSaving: boolean = false;

  constructor(private service: SystemService, private cd: ChangeDetectorRef, private fb: FormBuilder, private messageService: MessageService, private confirmationService: ConfirmationService) { }

  ngOnInit() {
    this.initForm();
    this.loadAppSettings();
    this.bindData();
  }

  private loadAppSettings() {
    this.service.Data.ExecuteApi<string>('GetAppSetting', { Key: 'AllowedImageExtensions' }).then((data) => {
      const extensions = data;
      if (extensions && extensions.length > 0) {
        this.allowedLogoExtensions = extensions;
        this.cd.detectChanges();
      }
    });
    this.service.Data.ExecuteApi<number>('GetAppSetting', { Key: 'MaxImageSize' }).then((data) => {
      const size = Number(data);
      if (size > 0) {
        this.maxLogoSizeBytes = size;
      }
    });
  }

  initForm() {
    this.settingForm = this.fb.group({
      Setting_ID: [0],
      SettingKey: ['', Validators.required],
      SettingValue: [''],
      IsActive: [ActiveStatus.IsActive, Validators.required],
      images: this.fb.group({
        desktop: this.fb.group({
          url: [''],
          base64: [''],
          fileName: [''],
          fileSize: [0]
        }),
        mobile: this.fb.group({
          url: [''],
          base64: [''],
          fileName: [''],
          fileSize: [0]
        })
      })
    });
  }

  onSettingKeyInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value;
    const valueWithUnderscores = value.replace(/\s+/g, '_');
    if (value !== valueWithUnderscores) {
      this.settingForm.patchValue({ SettingKey: valueWithUnderscores });
    }
  }

  onStatusFilterChange() {
    this.first = 0;
    this.filteredSettings = this.PageData.selectedStatus == null
      ? this.settingList
      : this.settingList.filter(s => (s.IsActive ? ActiveStatus.IsActive : ActiveStatus.Draft) === this.PageData.selectedStatus);
  }

  bindData() {
    this.isLoadingData = true;
    this.service.Data.ExecuteApi<WebsiteSettingModel[]>('7C1E2A90-4B3D-4E5F-9A6B-2D8F1C0E5A37', { Admin_ID: this.service.Account.Admin_ID })
      .then((data) => {
        this.settingList = Array.isArray(data) ? data : [];
        this.onStatusFilterChange();
        this.isLoadingData = false;
        this.cd.detectChanges();
    }, () => {
      this.isLoadingData = false;
    });
  }

  openAddSetting() {
    this.initForm();
    this.isEditMode = false;
    this.drawerVisible = true;
  }

  editSettingData(element: WebsiteSettingModel) {
    this.isEditMode = true;
    this.settingForm.patchValue({
      Setting_ID: element.Setting_ID,
      SettingKey: element.SettingKey,
      SettingValue: element.SettingValue,
      IsActive: element.IsActive ? ActiveStatus.IsActive : ActiveStatus.Draft,
      images: {
        desktop: {
          url: element.DesktopImageUrl || '',
          base64: '',
          fileName: '',
          fileSize: 0
        },
        mobile: {
          url: element.MobileImageUrl || '',
          base64: '',
          fileName: '',
          fileSize: 0
        }
      }
    });
    this.drawerVisible = true;
  }

  async onLogoSelected(event: Event, type: 'desktop' | 'mobile') {
    if (this.isSaving) return;
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const extension = file.name.includes('.') ? file.name.substring(file.name.lastIndexOf('.')).toLowerCase() : '';
    if (!this.allowedLogoExtensions.split(',').map(e => e.trim()).includes(extension)) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: `${file.name} is not supported. Upload PNG, JPG, or JPEG only.` });
      input.value = '';
      return;
    }
    if (file.size > this.maxLogoSizeBytes) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: `${file.name} exceeds the ${Math.round(this.maxLogoSizeBytes / (1024 * 1024))}MB limit` });
      input.value = '';
      return;
    }

    this.isReadingLogo = true;
    try {
      const allowedExtensions = this.allowedLogoExtensions.split(',').map(ext => ext.trim());
      const result = await this.service.Data.ReadUploadFile(file, allowedExtensions);
      if (result?.base64) {
        this.settingForm.patchValue({
          images: {
            [type]: {
              base64: result.base64,
              fileName: file.name,
              fileSize: result.fileSize
            }
          }
        });
        input.value = '';
        this.cd.detectChanges();
      } else {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: `Failed to read ${file.name}` });
      }
    } finally {
      this.isReadingLogo = false;
      this.cd.detectChanges();
    }
  }

  replaceLogo(type: 'desktop' | 'mobile') {
    this.settingForm.patchValue({
      images: {
        [type]: {
          url: '',
          base64: '',
          fileName: '',
          fileSize: 0
        }
      }
    });
    this.cd.detectChanges();
  }

  getLogoPreview(type: 'desktop' | 'mobile'): string {
    const imageData = this.settingForm?.value?.images?.[type];
    const base64 = imageData?.base64;
    if (base64) return base64;
    const url = imageData?.url;
    return url ? this.logoImageBaseUrl + url : '';
  }

  getRowLogoUrl(url?: string): string {
    return url ? this.logoImageBaseUrl + url : '';
  }

  saveSettingData() {
    if (this.isSaving) return;
    if (this.settingForm.invalid) {
      this.settingForm.markAllAsTouched();
      return;
    }
    this.isSaving = true;
    const v = this.settingForm.value;
    const obj: any = {
      Admin_ID: this.service.Account.Admin_ID,
      Setting_ID: v.Setting_ID,
      SettingKey: v.SettingKey,
      SettingValue: v.SettingValue,
      IsActive: v.IsActive === ActiveStatus.IsActive,
      DesktopImageUrl: v.images?.desktop?.url || '',
      MobileImageUrl: v.images?.mobile?.url || '',
      DesktopImageBase64: v.images?.desktop?.base64 || '',
      DesktopImageFileName: v.images?.desktop?.fileName || '',
      DesktopImageFileSize: v.images?.desktop?.fileSize || 0,
      MobileImageBase64: v.images?.mobile?.base64 || '',
      MobileImageFileName: v.images?.mobile?.fileName || '',
      MobileImageFileSize: v.images?.mobile?.fileSize || 0
    };
    this.service.Data.ExecuteApi<any>('3F9B6D21-8A4C-4D7E-B1F5-6E2A9C4D8B10', obj)
    .then((res) => {
      this.isSaving = false;
      if (res > 0) {
        this.drawerVisible = false;
        this.bindData();
        this.service.CompanyLogoChanged.next();
        const successMessage = this.isEditMode ? 'Setting updated successfully' : 'Setting saved successfully';
        this.messageService.add({ severity: 'success', summary: 'Success', detail: successMessage });
      } else {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save setting' });
      }
      this.cd.detectChanges();
    }, () => {
      this.isSaving = false;
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save setting' });
      this.cd.detectChanges();
    });
  }

  deleteSetting(element: WebsiteSettingModel) {
    confirmDialog(this.confirmationService, {
      message: `Are you sure you want to delete "${element.SettingKey}"?`,
      accept: () => this.deleteSettingRecord(element)
    });
  }

  private deleteSettingRecord(element: WebsiteSettingModel) {
    this.service.Data.ExecuteApi<any>('A5D8F3E6-1C2B-4A9D-8E7F-0B3C5D9E2F64', { Setting_ID: element.Setting_ID, Admin_ID: this.service.Account.Admin_ID })
      .then((res) => {
        if (res > 0) {
          this.bindData();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Setting deleted successfully' });
        } else {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete setting' });
        }
        this.cd.detectChanges();
      }, () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete setting' });
        this.cd.detectChanges();
      });
  }

  resetSettingForm() {
    this.initForm();
    this.isSaving = false;
    this.isEditMode = false;
    this.drawerVisible = false;
  }

  truncateText(value?: string, maxLength: number = 20): string {
    if (!value) return '-';
    return value.length > maxLength ? value.substring(0, maxLength) + '...' : value;
  }
}

export interface WebsiteSettingPageData {
  selectedStatus?: number | null;
}

export class WebsiteSettingModel {
  Setting_ID!: number;
  Admin_ID?: number;
  SettingKey?: string;
  SettingValue?: string;
  DesktopImageUrl?: string;
  MobileImageUrl?: string;
  IsActive?: boolean;
  UpdatedAt?: Date;
}
