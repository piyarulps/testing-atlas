import { HttpClient, HttpClientModule } from '@angular/common/http';
import { inject, TestBed } from '@angular/core/testing';
import { TranslationLoaderService } from './translation-loader.service';

describe('Service: TranslationLoader', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TranslationLoaderService, HttpClient],
      imports: [HttpClientModule]
    });
  });

  it('should ...', inject(
    [TranslationLoaderService],
    (service: TranslationLoaderService) => {
      expect(service).toBeTruthy();
    }
  ));

  it('should fetch locales based on the input', inject(
    [TranslationLoaderService],
    (service: TranslationLoaderService) => {
      service.getTranslation(`en_US`).subscribe((res) => {
        expect(res.LANGUAGE).toEqual('English');
      });
      service.getTranslation(`fr`).subscribe((res) => {
        expect(res.LANGUAGE).toEqual('French');
      });
    }
  ));
});
