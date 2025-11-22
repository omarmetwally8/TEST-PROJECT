import { User, Project, Permission } from '../types';

export const hasPermission = (user: User, project: Project, permission: Permission): boolean => {
  if (!user || !project) {
    return false;
  }

  // Admins have all permissions implicitly
  if (user.role === 'admin') {
    return true;
  }

  // Check for specific permissions for regular users
  const userPermissions = project.users?.[user.id]?.permissions;

  if (userPermissions && userPermissions.includes(permission)) {
    return true;
  }
  
  return false;
};
