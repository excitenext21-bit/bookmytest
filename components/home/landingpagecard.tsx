import {Card, Text} from '@nextui-org/react';
import React from 'react';
import {Community} from '../icons/community';
import {Box} from '../styles/box';
import {Flex} from '../styles/flex';

interface LandingPageProps {
   landingPageCount: number; // Assuming count is of type number
 }



export const Landingpagecard: React.FC<LandingPageProps>  = ({landingPageCount}) => {
   return (
      <Card
         css={{
            mw: '375px',
            bg: '$gray600',
            borderRadius: '$xl',
            px: '$6',
         }}
      >
         <Card.Body css={{py: '$14'}}>
            <Flex css={{gap: '$5'}}>
               {/* <Community /> */}
               <Flex direction={'column'}>
                  <Text span css={{color: 'white', fontWeight:'bold'}}>
                    Landing Page
                  </Text>
               </Flex>
            </Flex>
            <Flex css={{gap: '$6', py: '$4'}} align={'center'}>
               <Text
                  span
                  size={'$xl'}
                  css={{color: 'white'}}
                  weight={'semibold'}
               >
             {landingPageCount}
               </Text>
            </Flex>
            <Flex css={{gap: '$12'}} align={'center'}>  
               <Box>
                  <Text
                     span
                     size={'$xs'}
                     css={{color: '$green600'}}
                     weight={'semibold'}
                  >
                     {'⭐'}
                  </Text>
                  <Text span   css={{color: '$white'}} size={'$xs'}>
                     View All Packages
                  </Text>
               </Box>
            </Flex>
         </Card.Body>
      </Card>
   );
};
