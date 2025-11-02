import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThreeEnvironment } from './three-environment';

describe('ThreeEnvironment', () => {
  let component: ThreeEnvironment;
  let fixture: ComponentFixture<ThreeEnvironment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThreeEnvironment]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ThreeEnvironment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
