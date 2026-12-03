import { TestBed } from '@angular/core/testing';
import { HomePage } from './home.page';

describe('HomePage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
    }).compileComponents();
  });

  it('renderiza la landing de CertiFlow', async () => {
    const fixture = TestBed.createComponent(HomePage);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Tus certificados');
    expect(compiled.querySelector('p-button button')?.textContent).toContain('Nueva emisión');
  });
});
