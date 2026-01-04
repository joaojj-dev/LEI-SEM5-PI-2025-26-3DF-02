import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Port3DViewComponent } from './port-3d-view.component';
import { PortLayoutService } from '../services/port-layout.service';
import { TextureConfigService } from '../services/texture-config.service';
import { AuthorizationService } from '../auth/authorization.service';
import { OperationalStatusService } from '../services/operational-status.service';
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
  let authService: jasmine.SpyObj<AuthorizationService>;
  let operationalStatusService: jasmine.SpyObj<OperationalStatusService>;

  const docksMock: any[] = [{ id: 1, name: 'Dock 1' }, { id: 2, name: 'Dock 2' }];
  const areasMock: any[] = [{ id: 1, name: 'Area 1' }];
  const vesselsMock: any[] = [{ id: 'v1', name: 'Vessel 1', type: 'Cargo' }];
  const cranesMock: any[] = [{ id: 'c1', name: 'Crane 1', kind: 'FixedCrane' }];

  beforeEach(async () => {
    layoutService = jasmine.createSpyObj('PortLayoutService', [
      'getDocks',
      'getStorageAreas',
      'getVessels',
      'getCranes',
    ]);

    authService = jasmine.createSpyObj('AuthorizationService', ['hasAnyRole']);
    authService.hasAnyRole.and.returnValue(true);

    operationalStatusService = jasmine.createSpyObj('OperationalStatusService', ['getStatusLegend', 'getOperationalStatus']);
    operationalStatusService.getStatusLegend.and.returnValue([]);
    operationalStatusService.getOperationalStatus.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [Port3DViewComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: PortLayoutService, useValue: layoutService },
        { provide: TextureConfigService, useValue: {} },
        { provide: AuthorizationService, useValue: authService },
        { provide: OperationalStatusService, useValue: operationalStatusService }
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
    tick(5000); // wait for model loading timeout to clear loading state
    fixture.detectChanges();

    expect(component.loading).toBeFalse();
    expect(component.error).toBeNull();
    expect(component.docks.length).toBe(2);
    expect(component.areas.length).toBe(1);
    expect(component.vessels.length).toBe(1);
    expect(component.cranes.length).toBe(1);

    // Initial objects (Camera, Spotlight, Sky, Land) + ambient light + floor + docks + areas + vessels + cranes
    expect(component.objects.length).toBe(11);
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
