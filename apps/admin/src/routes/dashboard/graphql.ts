import { gql } from '@apollo/client';

export const ME = gql`
  query Me {
    me {
      id
      email
      roles
    }
  }
`;

export const ADMIN_HEALTH = gql`
  query AdminHealth {
    admin {
      health
    }
  }
`;
