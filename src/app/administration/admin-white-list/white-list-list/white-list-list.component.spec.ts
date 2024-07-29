import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WhiteListListComponent } from './white-list-list.component';

describe('WhiteListListComponent', () => {
  let component: WhiteListListComponent;
  let fixture: ComponentFixture<WhiteListListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WhiteListListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WhiteListListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
