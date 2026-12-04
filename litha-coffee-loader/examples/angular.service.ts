// Angular 16+ — service injectable + utilisation dans un composant.
import { Injectable, OnDestroy } from '@angular/core';
import { createLithaLoader, LithaCoffeeLoader, LithaOptions } from '@rovoxo/litha-coffee-loader';

@Injectable({ providedIn: 'root' })
export class LithaLoaderService implements OnDestroy {
  private loader: LithaCoffeeLoader = createLithaLoader({ drink: 'espresso', delay: 200 });

  configure(options: LithaOptions) { this.loader.configure(options); }
  start() { this.loader.start(); }
  setProgress(p: number) { this.loader.setProgress(p); }
  stop(success = true) { this.loader.stop({ success }); }
  track<T>(task: Promise<T>) { return this.loader.track(task); }

  ngOnDestroy() { this.loader.destroy(); }
}

/* Dans un composant :
   constructor(private litha: LithaLoaderService, private http: HttpClient) {}
   load() { this.litha.track(firstValueFrom(this.http.get('/api/data'))); }

   Avec un HttpInterceptor, on peut afficher le loader pour toutes les requêtes :
   intercept(req, next) {
     this.litha.start();
     return next.handle(req).pipe(finalize(() => this.litha.stop()));
   }
   Pour utiliser <litha-coffee-loader> dans un template : schemas: [CUSTOM_ELEMENTS_SCHEMA] */
