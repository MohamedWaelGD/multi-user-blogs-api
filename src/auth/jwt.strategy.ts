import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from './auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET || 'mysecretkey',
      ignoreExpiration: false,
    });
  }

  async validate(payload: { sub: number; username: string }) {
    console.log('JWT Validation - Payload:', payload);

    if (!payload.sub || !payload.username) {
      console.log('Invalid payload: missing sub or username');
      throw new UnauthorizedException('Invalid token payload');
    }

    const user = await this.authService.validateUser(payload);

    if (!user) {
      console.log('User not found in database for id:', payload.sub);
      throw new UnauthorizedException('User not found');
    }

    console.log('User validated successfully:', user.id, user.username);
    return user;
  }
}