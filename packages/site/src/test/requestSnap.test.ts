import { useRequest } from '../hooks/useRequest';
import { useRequestSnap } from '../hooks/useRequestSnap';
import { shouldPreferLocalSnap } from '../utils/snap';

jest.mock('../config', () => jest.requireActual('../config/snap'));
jest.mock('../hooks/useRequest', () => ({ useRequest: jest.fn() }));
jest.mock('../hooks/MetamaskContext', () => ({
  useMetaMaskContext: () => ({
    setInstalledSnap: jest.fn(),
    setIsInstallingSnap: jest.fn(),
  }),
}));
jest.mock('../utils/snap', () => ({
  ...jest.requireActual('../utils/snap'),
  shouldPreferLocalSnap: jest.fn(),
}));

describe('useRequestSnap', () => {
  it('lets MetaMask resolve the npm Snap even when the site has an older version configured', async () => {
    const snapId = 'npm:@coti-io/coti-snap';
    const installed = { id: snapId, version: '1.0.54-8a5cfb' };
    const request = jest.fn().mockResolvedValue({ [snapId]: installed });
    jest.mocked(useRequest).mockReturnValue(request);
    jest.mocked(shouldPreferLocalSnap).mockReturnValue(false);

    const connect = useRequestSnap(snapId, '1.0.52-eeccdb');
    expect(await connect()).toStrictEqual(installed);
    expect(request).toHaveBeenCalledWith({
      method: 'wallet_requestSnaps',
      params: { [snapId]: {} },
    });
  });
});
