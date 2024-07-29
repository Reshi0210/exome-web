import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilterStatusListComponent } from './filter-status-list.component';

describe('FilterStatusListComponent', () => {
  let component: FilterStatusListComponent;
  let fixture: ComponentFixture<FilterStatusListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FilterStatusListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FilterStatusListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
