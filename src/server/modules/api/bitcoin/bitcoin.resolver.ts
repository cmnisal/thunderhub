import { Query, Resolver } from '@nestjs/graphql';
import { FetchService } from '../../fetch/fetch.service';
import { Inject } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { BitcoinFee } from './bitcoin.types';
import { ConfigService } from '@nestjs/config';
import { toWithError } from 'src/server/utils/async';

@Resolver()
export class BitcoinResolver {
  constructor(
    private configService: ConfigService,
    private fetchService: FetchService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger
  ) {}

  @Query(() => String)
  async getBitcoinPrice() {
    try {
      const response = await this.fetchService.fetchWithProxy(
        this.configService.get('urls.ticker')
      );
      const json = await response.json();

      // blockchain.info/ticker does not offer LKR, so it is fetched
      // separately and merged in without failing the whole request.
      const [lkr] = await toWithError(this.getLkrPrice());
      if (lkr) {
        json.LKR = lkr;
      }

      return JSON.stringify(json);
    } catch (error: any) {
      this.logger.error('Error getting bitcoin price', { error });
      throw new Error('Problem getting Bitcoin price.');
    }
  }

  private async getLkrPrice() {
    const response = await this.fetchService.fetchWithProxy(
      this.configService.get('urls.lkrTicker')
    );
    const json = (await response.json()) as any;
    const last = json?.bitcoin?.lkr;

    if (typeof last !== 'number') {
      throw new Error('Missing LKR price');
    }

    return { '15m': last, last, buy: last, sell: last, symbol: 'Rs' };
  }

  @Query(() => BitcoinFee)
  async getBitcoinFees() {
    try {
      const response = await this.fetchService.fetchWithProxy(
        this.configService.get('urls.fees')
      );
      const json = (await response.json()) as any;

      if (json) {
        const { fastestFee, halfHourFee, hourFee, minimumFee } = json;
        return {
          fast: fastestFee,
          halfHour: halfHourFee,
          hour: hourFee,
          minimum: minimumFee,
        };
      }
      throw new Error('Problem getting Bitcoin fees.');
    } catch (error: any) {
      this.logger.error('Error getting bitcoin fees', { error });
      throw new Error('Problem getting Bitcoin fees.');
    }
  }
}
