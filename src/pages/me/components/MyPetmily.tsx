import { Link } from 'react-router-dom';
import { BadgePlus } from 'lucide-react';

import MyPetContainer from './MyPetContainer';
import Text from '@/components/ui/atoms/Text/Text';
import Flex from '@/components/ui/Flex';
import Button from '@/components/ui/atoms/Button/Button';

export default function MyPetmily() {
  return (
    <section>
      <Flex $justify="between" $align="center">
        <Text $size="lg">나의 Petmily</Text>
        <Button variant="transparent" size="icon-lg" asChild>
          <Link to="/me/pets/register">
            <BadgePlus />
          </Link>
        </Button>
      </Flex>

      <MyPetContainer />
    </section>
  );
}
