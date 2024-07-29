import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WhiteListEditComponent } from './white-list-edit.component';

describe('WhiteListEditComponent', () => {
  let component: WhiteListEditComponent;
  let fixture: ComponentFixture<WhiteListEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WhiteListEditComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WhiteListEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
