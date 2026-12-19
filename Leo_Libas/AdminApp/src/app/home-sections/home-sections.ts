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
  selector: 'app-home-sections',
  imports: [CommonModule, TableModule, DrawerModule, FormsModule, ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, FormatDatePipe],
  templateUrl: './home-sections.html',
})
export class HomeSections {
  first: number = 0;
  public sectionList: HomeSectionModel[] = [];
  public filteredSections: HomeSectionModel[] = [];
  public isLoadingData: boolean = false;
  public drawerVisible: boolean = false;
  public isEditMode: boolean = false;
  public sectionForm!: FormGroup;
  public PageData: HomeSectionPageData = { selectedStatus: null };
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
    this.sectionForm = this.fb.group({
      Section_ID: [0],
      SectionName: ['', Validators.required],
      Description: [''],
      DisplayOrder: [0],
      ProductLimit: [0],
      Status: [ActiveStatus.IsActive, Validators.required]
    });
  }

  getStatus(element: HomeSectionModel): number {
    return element.IsDraft ? ActiveStatus.Draft : ActiveStatus.IsActive;
  }

  onStatusFilterChange() {
    this.first = 0;
    this.applyStatusFilter();
  }

  applyStatusFilter() {
    this.filteredSections = this.PageData.selectedStatus == null
      ? this.sectionList
      : this.sectionList.filter(s => this.getStatus(s) === this.PageData.selectedStatus);
  }

  bindData() {
    this.isLoadingData = true;
    this.service.Data.ExecuteApi<HomeSectionModel[]>('4AEF4865-2503-4A69-A8FE-0A791BC30D34', { Admin_ID: this.service.Account.Admin_ID })
      .then((data) => {
        this.sectionList = Array.isArray(data) ? data : [];
        this.applyStatusFilter();
        this.isLoadingData = false;
        this.cd.detectChanges();
    }, () => {
      this.isLoadingData = false;
    });
  }

  OpenAddSection() {
    this.initForm();
    this.isEditMode = false;
    this.drawerVisible = true;
  }

  editSectionData(element: HomeSectionModel) {
    this.isEditMode = true;
    this.sectionForm.patchValue({
      Section_ID: element.Section_ID,
      SectionName: element.SectionName,
      Description: element.Description,
      DisplayOrder: element.DisplayOrder,
      ProductLimit: element.ProductLimit,
      Status: this.getStatus(element)
    });
    this.drawerVisible = true;
  }

  saveSectionData() {
    if (this.sectionForm.invalid) {
      this.sectionForm.markAllAsTouched();
      return;
    }

    const isActive = this.sectionForm.value.Status === ActiveStatus.IsActive;
    let obj: any = {
      Admin_ID: this.service.Account.Admin_ID,
      Section_ID: this.sectionForm.value.Section_ID,
      SectionName: this.sectionForm.value.SectionName,
      Description: this.sectionForm.value.Description,
      DisplayOrder: this.sectionForm.value.DisplayOrder ?? 0,
      ProductLimit: this.sectionForm.value.ProductLimit ?? 0,
      IsActive: isActive,
      IsDraft: !isActive
    }
    this.service.Data.ExecuteApi<any>('E7378298-B11A-4E49-B9B7-CBE8788B3A28', obj)
    .then((res) => {
      if(res > 0){
        this.drawerVisible = false;
        this.bindData();
        const successMessage = this.isEditMode ? 'Section updated successfully' : 'Section saved successfully';
        this.messageService.add({ severity: 'success', summary: 'Success', detail: successMessage });
      }else if(res === -2){
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Section Name already exists' });
      }else if(res === -3){
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Display Order already exists' });
      }else{
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save section' });
      }
      this.cd.detectChanges();
      }, () => {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save section' });
      this.cd.detectChanges();
    });
  }

  deleteSection(element: HomeSectionModel){
    confirmDialog(this.confirmationService, {
      message: `Are you sure you want to delete "${element.SectionName}"?`,
      accept: () => this.deleteSectionRecord(element)
    });
  }

  private deleteSectionRecord(element: HomeSectionModel){
    this.service.Data.ExecuteApi<any>('B47DF9B7-CB2F-4723-99FD-B5C3DA03F52F', {Section_ID : element.Section_ID, Admin_ID : this.service.Account.Admin_ID})
      .then((res) => {
        if(res > 0){
          this.bindData();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Section deleted successfully' });
        }else{
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete section' });
        }
        this.cd.detectChanges();
        }, () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete section' });
        this.cd.detectChanges();
      });
  }

  resetSectionForm() {
    this.initForm();
    this.isLoadingData = false;
    this.isEditMode = false;
    this.drawerVisible = false;
  }
}

export interface HomeSectionPageData {
  selectedStatus?: number | null;
}

export class HomeSectionModel {
  Section_ID!: number;
  Admin_ID?: number;
  SectionName?: string;
  SectionKey?: string;
  Description?: string;
  DisplayOrder?: number;
  ProductLimit?: number;
  IsActive?: boolean;
  IsDraft?: boolean;
  CreatedAt?: Date;
  UpdatedAt?: Date;
}
