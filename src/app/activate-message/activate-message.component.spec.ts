import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivateMessageComponent } from './activate-message.component';

describe('ActivateMessageComponent', () => {
  let component: ActivateMessageComponent;
  let fixture: ComponentFixture<ActivateMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ActivateMessageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActivateMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
