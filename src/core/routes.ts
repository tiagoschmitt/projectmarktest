import { Router } from 'express';
import { container } from '@core/di/container';
import { controllers } from '@core/config';
import { UserRoleType } from '../domain/value-objects/user-role.value-object';

const router = Router();

interface RoutesOptions {
  authMiddleware?: any;
  roleChecker?: (requiredRoles: UserRoleType[]) => any;
}

export function routes(options: RoutesOptions = {}) {
  const { authMiddleware, roleChecker } = options;
  const files = controllers();

  files.forEach((modulePath) => {
    const importedModule = require(modulePath);

    Object.values(importedModule).forEach((ControllerClass: any) => {
      const path: string = Reflect.getMetadata('path', ControllerClass);

      if (path) {
        const controllerInstance = container.resolve<any>(ControllerClass);
        const routes = Reflect.getMetadata('routes', ControllerClass) || [];
        const middlewares =
          Reflect.getMetadata('middlewares', ControllerClass) || [];
        const controllerAuthRequired = Reflect.getMetadata(
          'auth:protected',
          ControllerClass
        );
        const controllerRoles = Reflect.getMetadata(
          'auth:requiredRole',
          ControllerClass
        );

        routes.forEach((route: any) => {
          const routeMiddlewares = middlewares
            .filter((m: any) => m.handler === route.handler)
            .map((m: any) => m.middleware);

          const methodAuthRequired = Reflect.getMetadata(
            'auth:protected',
            ControllerClass.prototype,
            route.handler
          );

          const methodRoles = Reflect.getMetadata(
            'auth:requiredRole',
            ControllerClass.prototype,
            route.handler
          );

          const requiresAuth = Boolean(
            (methodAuthRequired ?? controllerAuthRequired) && authMiddleware
          );
          const authMiddlewares =
            requiresAuth && authMiddleware ? [authMiddleware] : [];

          const requiredRoles = (methodRoles ?? controllerRoles) as
            | UserRoleType[]
            | undefined;
          const roleMiddlewares =
            requiredRoles && roleChecker ? [roleChecker(requiredRoles)] : [];

          const enhancedMiddlewares = [
            ...authMiddlewares,
            ...roleMiddlewares,
            ...routeMiddlewares,
          ];

          const ref = router[route.method as keyof Router] as Function;
          const actionMethod = ref.bind(router);

          const fullPath = `${path}${route.path}`;
          const handler = controllerInstance[route.handler];

          actionMethod(
            fullPath,
            ...enhancedMiddlewares,
            handler.bind(controllerInstance)
          );

          console.log(
            `\x1b[32mRegistered route: [${route.method.toUpperCase()}] ${fullPath}`,
            '\x1b[0m'
          );
        });
      }
    });
  });

  return router;
}
