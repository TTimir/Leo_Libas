import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { DrawerModule } from 'primeng/drawer';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { SystemService } from '../../services/SystemService';
import { FormatDatePipe } from '../pipes/format-date.pipe';

@Component({
  selector: 'app-users',
  imports: [CommonModule, TableModule, DrawerModule, FormsModule, ReactiveFormsModule, ButtonModule, InputTextModule, FormatDatePipe],
  templateUrl: './users.html',
})
export class Users {
  first: number = 0;
  public customerList: UserModel[] = [];
  public isLoadingData: boolean = false;
  public drawerVisible: boolean = false;
  public isEditMode: boolean = false;
  public userForm!: FormGroup;
  
  constructor(private service: SystemService, private cd: ChangeDetectorRef, private fb: FormBuilder, private messageService: MessageService) { }
  
  ngOnInit(){
    this.initForm();
    this.bindData();
  }

  initForm() {
    this.userForm = this.fb.group({
      User_ID: [0],
      UserName: ['', Validators.required],
      FullName: ['', Validators.required],
      Email: ['', Validators.required],
      PhoneNo: ['', Validators.required]
    });
  }

  bindData(){
    this.isLoadingData = true;
    this.service.Data.ExecuteApi<UserModel[]>('1BE66788-3122-4D63-9FFD-92C57A018D06', 
      { Admin_ID : this.service.Account.Admin_ID }
    ).then((data) => {
      this.customerList = data ?? [];
      this.isLoadingData = false;
      this.cd.detectChanges();
    }, () => {
      this.isLoadingData = false;
    });
  }

  editUserData(element: UserModel){
    this.isEditMode = true;
    this.userForm.patchValue({
      User_ID: element.User_ID,
      UserName: element.UserName,
      FullName: element.FullName,
      Email: element.Email,
      PhoneNo: element.PhoneNo
    });
    this.drawerVisible = true;
  }

  resetUserForm(){
    this.userForm.reset();
    this.isLoadingData = false;
    this.isEditMode = false;
    this.drawerVisible = false;
    this.userForm.get('UserName')?.enable();
  }

  saveUserData(){
    if(this.userForm.invalid){
      // Object.keys(this.userForm.controls).forEach(key => {
      //   this.userForm.get(key)?.markAsTouched();
      // });
      this.userForm.markAllAsTouched();
      return;
    }

    let obj: any = {
      Admin_ID: this.service.Account.Admin_ID,
      User_ID: this.userForm.value.User_ID,
      UserName: this.userForm.value.UserName,
      FullName: this.userForm.value.FullName,
      Email: this.userForm.value.Email,
      PhoneNo: this.userForm.value.PhoneNo
    }
    this.service.Data.ExecuteApi<any>('432BABED-B3E9-4155-B210-65412147D27E', obj)
    .then((res) => {
      if(res > 0){
        this.drawerVisible = false;
        this.bindData();
        const successMessage = this.isEditMode ? 'User updated successfully' : 'User saved successfully';
        this.messageService.add({ severity: 'success', summary: 'Success', detail: successMessage });
      }else{
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save user' });
      }
      }, () => {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save user' });
    });
  }

  deleteUser(element: UserModel){
    this.service.Data.ExecuteApi<any>('EA72893E-977F-4E3F-BCCD-B43867F352FF', {User_ID : element.User_ID, Admin_ID : this.service.Account.Admin_ID})
    .then((res) => {
      if(res > 0){
        this.bindData();
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'User deleted successfully' });
      }else{
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete user' });
      }
      }, () => {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete user' });
    });
  }
}

export class UserModel{
  User_ID!: number;
  UserName!: string;
  FullName!: string;
  Email!: string;
  PhoneNo!: string;
  CreatedDate!: Date;
  UpdatedDate!: Date;
}