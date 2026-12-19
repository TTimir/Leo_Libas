import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

import { routes } from './app.routes';
import { provideHttpClient } from '@angular/common/http';
import { ConfirmationService } from 'primeng/api';

const leoLibasPreset = definePreset(Aura, {
  semantic: {
    primary: {
      color: '#6571ff',
      hoverColor: '#5660d9',
      activeColor: '#505acc',
      contrastColor: '#ffffff'
    },
    content: {
      background: 'light-dark({surface.0}, #0c1427)',
      hoverBackground: 'light-dark({surface.100}, #212a3a)',
      borderColor: 'light-dark({surface.200}, #172340)'
    },
    text: {
      color: 'light-dark({surface.700}, #d0d6e1)',
      hoverColor: 'light-dark({surface.800}, #ffffff)',
      mutedColor: 'light-dark({surface.500}, #7987a1)',
      hoverMutedColor: 'light-dark({surface.600}, #9aa7bd)'
    },
    formField: {
      background: 'light-dark({surface.0}, #0c1427)',
      color: 'light-dark({surface.700}, #d0d6e1)',
      borderColor: 'light-dark({surface.300}, #172340)'
    },
    overlay: {
      modal: {
        background: 'light-dark({surface.0}, #0c1427)',
        borderColor: 'light-dark({surface.200}, #172340)'
      },
      popover: {
        background: 'light-dark({surface.0}, #0c1427)',
        borderColor: 'light-dark({surface.200}, #172340)'
      },
      select: {
        background: 'light-dark({surface.0}, #0c1427)',
        borderColor: 'light-dark({surface.200}, #172340)'
      }
    }
  },
  components: {
    datatable: {
      root: {
        borderColor: 'light-dark({content.border.color}, #172340)'
      },
      row: {
        stripedBackground: 'light-dark({surface.50}, #101a30)'
      }
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    ConfirmationService,
    provideRouter(routes, withHashLocation()),
    provideAnimationsAsync(),
    providePrimeNG({
      theme: {
        preset: leoLibasPreset,
        options: {
          darkModeSelector: '[data-bs-theme=dark]'
        }
      }
    })
  ]
};
