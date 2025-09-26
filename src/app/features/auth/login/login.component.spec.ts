import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { LoginComponent } from './login.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;

  beforeEach(async () => {
  await TestBed.configureTestingModule({ imports: [ReactiveFormsModule, HttpClientTestingModule, RouterTestingModule], declarations: [LoginComponent] }).compileComponents();
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('has form controls and can set values', () => {
    const usernameInput = fixture.debugElement.query(By.css('#username')).nativeElement as HTMLInputElement;
    const passwordInput = fixture.debugElement.query(By.css('#password')).nativeElement as HTMLInputElement;

    usernameInput.value = 'test';
    usernameInput.dispatchEvent(new Event('input'));
    passwordInput.value = '1234';
    passwordInput.dispatchEvent(new Event('input'));

    expect(component.form.value.username).toBe('test');
    expect(component.form.value.password).toBe('1234');
  });
});
