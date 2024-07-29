import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminConfrontConfrontGenesComponent } from './admin-confront-confront-genes.component';

describe('AdminConfrontConfrontGenesComponent', () => {
  let component: AdminConfrontConfrontGenesComponent;
  let fixture: ComponentFixture<AdminConfrontConfrontGenesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminConfrontConfrontGenesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminConfrontConfrontGenesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
