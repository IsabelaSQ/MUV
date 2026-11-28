<?php

namespace Database\Seeders;

/**
 * Textos de demonstração do Blog (conteúdo educativo fictício).
 */
class DemoPosts
{
    /**
     * Foto de capa (id no Unsplash) de cada artigo, uma diferente para cada um.
     *
     * @var array<string, string>
     */
    public const COVERS = [
        'Como começar a correr com constância' => '1538805060514-97d9cc17730c',
        'Como definir metas possíveis para seus treinos' => '1483721310020-03333e577078',
        'Hábitos simples para apoiar sua rotina esportiva' => '1490645935967-10de6ba17061',
        'Por que os dias leves também contam' => '1544367567-0f2fcb009e0b',
        'Como encaixar o fortalecimento na semana' => '1534438327276-14e5300c3a48',
        'O que fazer quando a rotina sai do plano' => '1571019613454-1cb2f99b2d8b',
        'Como ajustar o ritmo nos treinos intervalados' => '1461896836934-ffe607ba8211',
        'Construindo uma semana de treino equilibrada' => '1584735935682-2f2b69dff9d2',
        'Sinais de que seu corpo precisa de mais recuperação' => '1506126613408-eca07ce68773',
        'Da rotina de treino ao dia da prova' => '1502904550040-7534597429ae',
        'Treino funcional de 20 minutos para dias corridos' => '1599058917212-d750089bc07e',
        'Mobilidade antes do treino: por onde começar' => '1518310383802-640c2de311b2',
        'Progressão de carga sem pressa' => '1541534741688-6078c6bfb5c5',
        'Respiração na natação: o primeiro passo para nadar mais' => '1530549387789-4c1017266635',
        'Seu primeiro 10 km: um plano de oito semanas' => '1486218119243-13883505764c',
        'Yoga para quem corre: três posturas para depois do treino' => '1552196563-55cd4e45efb3',
    ];

    public static function coverUrl(string $title): ?string
    {
        $photoId = self::COVERS[$title] ?? null;

        return $photoId ? "https://images.unsplash.com/photo-{$photoId}?auto=format&fit=crop&w=900&h=500&q=80" : null;
    }

    /**
     * @return list<array{title: string, category: string, body: string, views: int}>
     */
    public static function editorial(): array
    {
        return [
            [
                'title' => 'Como começar a correr com constância',
                'category' => 'Corrida',
                'views' => 2410,
                'body' => "Começar a correr não exige uma planilha complicada nem treinos longos. O primeiro passo é escolher dias e horários que caibam na rotina. Duas ou três sessões curtas por semana já ajudam a criar regularidade.\n\nAlterne caminhada e corrida leve no início. Caminhe alguns minutos para aquecer e intercale períodos confortáveis de corrida com pausas caminhando. O ritmo deve permitir conversar sem ficar sem fôlego.\n\nAumente o tempo aos poucos e mantenha dias de descanso entre as sessões. Se sentir dor persistente, interrompa o treino e procure orientação profissional. Recuperação faz parte da evolução.\n\nMais importante do que correr rápido é conseguir voltar na semana seguinte. Registre como se sentiu, celebre pequenas conquistas e ajuste o plano quando a rotina mudar.",
            ],
            [
                'title' => 'Como definir metas possíveis para seus treinos',
                'category' => 'Planejamento',
                'views' => 1930,
                'body' => "Uma meta de treino funciona melhor quando tem relação com a sua rotina atual. Antes de definir distância, ritmo ou frequência, considere o tempo disponível, sua experiência e o que gostaria de alcançar.\n\nTransforme o objetivo maior em etapas simples. Em vez de pensar apenas em completar uma prova, planeje sessões consistentes, períodos de recuperação e pequenas revisões do progresso.\n\nRevise a meta quando necessário. Uma semana corrida ou um treino perdido não apagam o trabalho feito; use essas informações para ajustar o próximo passo com equilíbrio.",
            ],
            [
                'title' => 'Hábitos simples para apoiar sua rotina esportiva',
                'category' => 'Bem-estar',
                'views' => 1640,
                'body' => "Sono, alimentação, hidratação e organização influenciam a forma como você se sente durante os treinos. Pequenos hábitos repetidos costumam ser mais sustentáveis do que mudanças radicais.\n\nDeixe roupas e equipamentos separados, planeje horários realistas e tenha água disponível quando fizer sentido para sua atividade. Inclua momentos de descanso e observe como o corpo responde.\n\nSe notar cansaço persistente ou desconforto, reduza o ritmo e converse com um profissional. Bem-estar também é parte do treinamento.",
            ],
            [
                'title' => 'Por que os dias leves também contam',
                'category' => 'Recuperação',
                'views' => 1320,
                'body' => "Dias leves não são dias perdidos. Eles ajudam o corpo a assimilar os estímulos e permitem manter a regularidade ao longo do tempo.\n\nA recuperação pode incluir descanso completo, caminhada confortável ou mobilidade leve, conforme o plano e como você está se sentindo. Não é necessário transformar toda sessão em um teste de desempenho.\n\nObserve sono, disposição e dores. Se um desconforto persistir ou piorar, procure orientação adequada antes de voltar a aumentar a carga.",
            ],
            [
                'title' => 'Como encaixar o fortalecimento na semana',
                'category' => 'Força',
                'views' => 980,
                'body' => "O fortalecimento pode apoiar a prática esportiva quando é planejado de acordo com seus objetivos e sua experiência. Comece com sessões curtas e movimentos que você consiga executar com controle.\n\nDistribua as sessões para que não atrapalhem os treinos principais e reserve tempo para recuperação. A quantidade de exercícios e a carga devem evoluir gradualmente.\n\nUm profissional pode ajudar a adaptar os movimentos, a frequência e a progressão às suas necessidades.",
            ],
            [
                'title' => 'O que fazer quando a rotina sai do plano',
                'category' => 'Motivação',
                'views' => 870,
                'body' => "Uma rotina nem sempre acontece como foi planejada. Trabalho, estudo, clima e imprevistos podem mudar a semana; isso não significa que você perdeu todo o progresso.\n\nRetome pelo próximo treino possível, sem tentar compensar todas as sessões perdidas de uma vez. Ajustar o plano é parte de uma rotina sustentável.\n\nSe as mudanças forem frequentes, reorganize os horários e converse com seu treinador sobre alternativas mais realistas.",
            ],
        ];
    }

    /**
     * @return array<string, list<array{title: string, category: string, body: string, views: int}>>
     */
    public static function byCoach(): array
    {
        return [
            'Marina Costa' => [
                [
                    'title' => 'Como ajustar o ritmo nos treinos intervalados',
                    'category' => 'Corrida',
                    'views' => 1210,
                    'body' => "O treino intervalado alterna períodos de esforço com pausas de recuperação. O objetivo não é correr cada repetição no limite, mas manter uma intensidade que permita completar a sessão com boa técnica.\n\nAntes de começar, faça um aquecimento progressivo. Inicie com caminhada ou trote leve e acrescente alguns movimentos de mobilidade.\n\nDurante as repetições, use a respiração e a percepção de esforço como referência. Se o ritmo cair muito ou a postura se desorganizar, reduza a velocidade ou aumente a recuperação.\n\nFinalize com alguns minutos leves e observe como se sentiu. Registrar o esforço ajuda seu treinador a ajustar as próximas sessões.",
                ],
                [
                    'title' => 'Construindo uma semana de treino equilibrada',
                    'category' => 'Treinamento',
                    'views' => 860,
                    'body' => "Uma semana de treino equilibrada combina estímulos diferentes com tempo suficiente para recuperar. A quantidade de sessões depende da sua experiência, dos seus objetivos e dos horários disponíveis.\n\nEvite colocar todos os treinos mais exigentes em dias consecutivos. Intercale sessões intensas com atividades leves ou descanso.\n\nSe precisar mudar um dia, reorganize a sequência sem tentar compensar tudo de uma vez.",
                ],
                [
                    'title' => 'Sinais de que seu corpo precisa de mais recuperação',
                    'category' => 'Recuperação',
                    'views' => 640,
                    'body' => "Sono ruim por vários dias, cansaço que não melhora e queda persistente de disposição podem indicar que vale rever a carga da semana.\n\nObserve como você se sente antes, durante e depois das sessões. Uma anotação simples sobre esforço, sono e desconfortos ajuda a identificar padrões.\n\nSe houver dor persistente ou piora dos sintomas, interrompa a atividade e procure orientação profissional.",
                ],
                [
                    'title' => 'Da rotina de treino ao dia da prova',
                    'category' => 'Preparação',
                    'views' => 410,
                    'body' => "A preparação para uma prova começa com um plano possível de seguir. Aumente a distância ou a intensidade gradualmente.\n\nEvite testar mudanças grandes de ritmo, equipamento ou alimentação no próprio dia da prova.\n\nNa semana da prova, priorize descanso e organização. No dia, comece em um ritmo controlado e ajuste conforme se sentir.",
                ],
            ],
            'Carla Ribeiro' => [
                [
                    'title' => 'Treino funcional de 20 minutos para dias corridos',
                    'category' => 'Funcional',
                    'views' => 1080,
                    'body' => "Pouco tempo não precisa significar treino nenhum. Um circuito de 20 minutos com agachamento, flexão adaptada, prancha e afundo já movimenta o corpo inteiro.\n\nFaça 40 segundos de cada exercício com 20 segundos de pausa e repita o circuito três vezes. Priorize a execução antes da velocidade.\n\nSe estiver começando, reduza o tempo de trabalho e aumente as pausas. O importante é manter a regularidade.",
                ],
                [
                    'title' => 'Mobilidade antes do treino: por onde começar',
                    'category' => 'Mobilidade',
                    'views' => 520,
                    'body' => "Cinco minutos de mobilidade preparam articulações e músculos para o esforço. Comece por quadril, tornozelos e coluna torácica.\n\nMovimentos lentos e controlados funcionam melhor do que alongamentos longos antes do treino.\n\nGuarde os alongamentos mais demorados para o fim da sessão ou para os dias de descanso.",
                ],
            ],
            'Rafael Mendes' => [
                [
                    'title' => 'Progressão de carga sem pressa',
                    'category' => 'Musculação',
                    'views' => 930,
                    'body' => "Aumentar a carga é importante para evoluir, mas a técnica vem primeiro. Quando você completar todas as repetições com boa execução por duas sessões seguidas, é hora de subir um pouco.\n\nPequenos incrementos são mais sustentáveis do que saltos grandes.\n\nAnote as cargas de cada treino. O registro mostra sua evolução e ajuda a planejar os próximos passos.",
                ],
            ],
            'Camila Nunes' => [
                [
                    'title' => 'Respiração na natação: o primeiro passo para nadar mais',
                    'category' => 'Natação',
                    'views' => 770,
                    'body' => "Muita gente cansa rápido na piscina por prender a respiração. Solte o ar debaixo d'água de forma contínua e use a saída da cabeça só para inspirar.\n\nPratique na borda antes de nadar: rosto na água, solte bolhas, gire a cabeça e inspire.\n\nCom a respiração ritmada, as distâncias ficam mais confortáveis.",
                ],
            ],
            'Fernanda Alves' => [
                [
                    'title' => 'Seu primeiro 10 km: um plano de oito semanas',
                    'category' => 'Corrida',
                    'views' => 1150,
                    'body' => "Se você já corre 5 km, oito semanas são suficientes para chegar aos 10 km com tranquilidade.\n\nMantenha três corridas por semana: uma leve, uma com variação de ritmo e um longão que cresce aos poucos.\n\nNa última semana, reduza o volume para chegar descansado à prova.",
                ],
            ],
            'Sofia Almeida' => [
                [
                    'title' => 'Yoga para quem corre: três posturas para depois do treino',
                    'category' => 'Yoga',
                    'views' => 690,
                    'body' => "Depois de correr, posturas simples ajudam a relaxar quadril e posterior de coxa.\n\nExperimente a postura da criança, o pombo adaptado e a pinça sentada, respirando devagar em cada uma por cerca de um minuto.\n\nRespeite seus limites: o objetivo é conforto, não alcançar a postura perfeita.",
                ],
            ],
        ];
    }
}
