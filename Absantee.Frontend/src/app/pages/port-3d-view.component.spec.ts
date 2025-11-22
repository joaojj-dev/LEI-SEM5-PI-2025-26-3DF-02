import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Port3DViewComponent } from './port-3d-view.component';
import { PortLayoutService } from '../services/port-layout.service';
import { TextureConfigService } from '../services/texture-config.service';
import { AmbientLight } from '../three-objects/ambientLight';
import { NO_ERRORS_SCHEMA } from '@angular/core';

@Component({
  selector: 'app-three-environment',
  template: '<canvas></canvas>'
})
class ThreeEnvironmentStub {
  @Input() size: any;
  @Input() objects: any[];
}

describe('Port3DViewComponent (US 3.3.1 / 3.3.2)', () => {
  let fixture: ComponentFixture<Port3DViewComponent>;
  let component: Port3DViewComponent;
  let layoutService: jasmine.SpyObj<PortLayoutService>;

  const docksMock = [{ id: 1 }, { id: 2 }];
  const areasMock = [{ id: 1 }];
  const vesselsMock = [{ id: 'v1' }];
  const cranesMock = [{ id: 'c1' }];

  beforeEach(async () => {
    layoutService = jasmine.createSpyObj('PortLayoutService', [
      'getDocks',
      'getStorageAreas',
      'getVessels',
      'getCranes',
    ]);

    await TestBed.configureTestingModule({
      imports: [Port3DViewComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: PortLayoutService, useValue: layoutService },
        { provide: TextureConfigService, useValue: {} }
      ]
    }).compileComponents();

    TestBed.overrideComponent(Port3DViewComponent, {
      set: { template: '<div></div>' }
    });
  });

  it('should load layout and build scene objects', fakeAsync(() => {
    layoutService.getDocks.and.returnValue(of(docksMock));
    layoutService.getStorageAreas.and.returnValue(of(areasMock));
    layoutService.getVessels.and.returnValue(of(vesselsMock));
    layoutService.getCranes.and.returnValue(of(cranesMock));

    fixture = TestBed.createComponent(Port3DViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    flushMicrotasks();
    fixture.detectChanges();

    expect(component.loading).toBeFalse();
    expect(component.error).toBeNull();
    expect(component.docks.length).toBe(2);
    expect(component.areas.length).toBe(1);
    expect(component.vessels.length).toBe(1);
    expect(component.cranes.length).toBe(1);

    // Initial objects (Camera, Sky, Land) + ambient light + floor + docks + areas + vessels + cranes
    expect(component.objects.length).toBe(10);
    expect(component.objects.some(o => o instanceof AmbientLight)).toBeTrue();
  }));

  it('should surface errors when layout fails to load', fakeAsync(() => {
    layoutService.getDocks.and.returnValue(throwError(() => new Error('network')));
    layoutService.getStorageAreas.and.returnValue(of([]));
    layoutService.getVessels.and.returnValue(of([]));
    layoutService.getCranes.and.returnValue(of([]));

    fixture = TestBed.createComponent(Port3DViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    flushMicrotasks();
    fixture.detectChanges();

    expect(component.loading).toBeFalse();
    expect(component.error).toContain('Failed to load port layout');
  }));
});
